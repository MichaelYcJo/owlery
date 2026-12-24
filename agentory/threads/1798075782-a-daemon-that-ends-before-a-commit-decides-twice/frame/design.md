# Design: a daemon that ends before a commit decides twice

The tree as read at `13c87db5719a0792536c24eccf39c4e74f9d28a5`.

## Scope

In, for #1807 and #660. A *judgment* here is a settlement of a round's open findings, a weighing of its open `should` findings, or the orchestrator's ruling on an inspector's question. Its *blocks* are the decision and the step it writes into the work item's `decisions.md`.

1. **A new module, `apps/desktop/src/daemon/judgment-left.ts`, finds in the text of a record of decisions the blocks an earlier run of the chain wrote for a judgment.** It reads text and gives ids and values. It reads no file, runs no git and writes nothing. The search for a ruling stands in a module of its own, `apps/desktop/src/daemon/chain/inspector-ruling.ts`, which `chain/standing.ts` reads too. What it takes for a match is `frame/plan.md` *Alternatives considered*, the rows on the match.
2. **The chain looks for a round's settlement or weighing before it asks for one or writes Owlery's own.** Where the worktree's record holds it, the chain starts no session for it. It closes the findings in the round's record to the decision found, writes the filing step where the record holds none for those findings, and commits under the subject the judgment has today (`apps/desktop/src/daemon/daemon-chain-run.ts`). S1 to S5.
3. **The ruling on an inspector's question names the question it answers, and the chain looks for it before it asks.** The ruling's grounds open as H1 states (`apps/desktop/src/daemon/judgment-records.ts`). Where the worktree's record holds the ruling and the branch's head does not, the chain commits the record under the ruling's subject and starts no session. S6.
4. **The branch's head says that an inspector's question is ruled on by the ruling's commit, as today, or by a record of decisions that holds the ruling as H1 states.** This is `unruled` of `apps/desktop/src/daemon/chain/standing.ts`. S7.
5. **A commit that fails takes back out of the record what this run wrote, and leaves the blocks it found.** S8.
6. **Each comment that says a cut settlement, weighing or ruling is asked again says what now happens.** They stand in `apps/desktop/src/daemon/chain/step.ts`, `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/judgment-records.ts`.
7. **The cases stand in a new file, `apps/desktop/test/chain-judgment-cut.test.ts` (H2), and in the test files of the modules items 1, 3 and 4 name.** The cases that hold a ruling's grounds today change with H1: `apps/desktop/test/chain-inspection.test.ts` and `apps/desktop/test/judgment-records.test.ts`.

Out, each with why:

- **The judgment of convergence, Owlery's decision that the rounds are not converging, the fold, and the ruling on a build's, a round's or a pass's questions.** The chain reads the first three from the worktree, and asks the last no more, so a cut leaves one of each (`frame/grounding.md` F3 and F4).
- **A step a stage's own answer leaves (`leaves:`), which a cut in the stage's commit doubles** (`frame/grounding.md` F5). The whole stage runs again there, so its first answer is not the judgment that stands. It needs another answer than this one: `## What the daemon could do beyond the issue`.
- **A judgment of the route that was cut.** It writes no second block: the next judgment refuses to write over the uncommitted routing (`frame/grounding.md` F6).
- **What the cut session's answer left beside the judgment:** its refused calls and any `leaves:` step of the orchestrator's. Where the daemon ended before the commit's turn wrote them, no file holds them, and a judgment that is found is committed without them.
- **Two writers in one worktree** (#193, #1299).
- **Duplicates a branch already holds.** Nothing takes a committed decision out.

## User scenarios & acceptance *(mandatory)*

*Cut* says that the daemon ended after a judgment's first write into `decisions.md` and before the commit that carries it. *Runs again* says that the chain is started again, by the next daemon or by a person.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, a settlement | Given a settlement that defers or rejects a finding, cut / when the chain runs again / then the head's `decisions.md` holds that one decision for the round, with its first grounds, maker and `heavy:` line, the round's record closes the findings to it, and no session of the orchestrator was started for the settlement. | `apps/desktop/test/chain-judgment-cut.test.ts` |
| S2, a filing step | Given a weighing, or a settlement, that sends a finding to a follow-up issue, cut after the step was written / when the chain runs again / then the head holds one decision and one filing step. Owlery's own settlement, which asks nobody, is held the same way. | the same file |
| S3, a person's word | Given S2, and a person who marked the step taken, or reversed the decision, before the chain ran again / then the head holds that step `taken`, or that decision `reversed` with its message, and no second decision and no second step. | the same file |
| S4, a cut between two writes | Given a weighing cut after its decision was written and before its step was / when the chain runs again / then the step is written beside the decision, one of each. | the same file |
| S5, another commit came first | Given S1 or S2, and a commit of something else, such as the person's word, that carried the blocks to the head / when the chain runs again / then the round's record is closed to the decision the head holds, and no second one is written. | the same file |
| S6, an inspector's question | Given a ruling on an inspector's question, a decision or a step, cut / when the chain runs again / then the head holds that one ruling, a commit of the ruling's subject carries it, no session was started for it, and the inspection runs again. | the same file |
| S7, a ruling another commit carried | Given S6, and a commit of something else that carried the ruling to the head / when the chain runs again / then the question reads as ruled on, and the inspection runs again. | the same file, and `apps/desktop/test/chain-standing.test.ts` |
| S8, the commit fails | Given a judgment found, on whose block a person's word stands, and a hook that refuses its commit / then the chain stops with the sentence it has today, the found blocks and the word stay in the worktree, and the next run finds them. A judgment this run wrote is taken back out, as today. | the same file; the cases of `apps/desktop/test/chain-judgments.test.ts` on a failed commit stay as they are |
| S9, nothing to find | Given a record that holds no block of the judgment, a decision whose findings are others than the ones the chain would settle now, or a ruling of an earlier build, whose grounds do not open as H1 states / then the judgment is asked, as today, and what stands in the record stays. | `apps/desktop/test/judgment-left.test.ts` |
| S10, a daemon that is killed | Given a daemon in a process of its own, ended with `SIGKILL` while a git hook holds the settlement's commit, which the hook then refuses / when a second daemon starts on the same run folder / then S1 holds. | `apps/desktop/test/chain-judgment-cut.test.ts` |

## User flow

The work changes no flow a user follows: the same decision and the same step stand in the lists, once.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **How a ruling on an inspector's question names it.** The `grounds:` line of the decision or of the step the ruling writes opens with `On the inspector's question of run <N>, inspection.md at blob <id>: `, and the orchestrator's grounds follow. `<N>` is the number of verdicts the inspection held when the question was ruled on, so the ruled verdict's place among them, counted from 1. The opening stands first, so the cut of a long text leaves it. The ruling on any other stage's question has no such opening. **Which text was judged is named too** (amended 2026-12-24, by round 1): the opening of a ruling holds the short id of the blob `inspection.md` has at the head it was asked at, and the grounds of a settlement and of a weighing open the same way with the short id of the blob of the round's record at the head. A search takes a block only where that id is the one of the text the chain judges now. The number of a round or of a run starts again once a person takes its commit off the branch, and the blob's id does not. That opening reads `On round <N>'s record at blob <id>: `. A settlement or a weighing without it, which an earlier build left, is asked again, except one that leaves every finding to fix, which stands from the worktree by its round's number alone. A record without it reads as before: the ruling's commit alone says that the question is ruled on. | the chain's next run, `apps/desktop/src/daemon/chain/standing.ts`, and a person who reads the decision in the window or in the pull request's body |
| H2 | **The names of the new test files:** `apps/desktop/test/chain-judgment-cut.test.ts` for the chain's cases, and `apps/desktop/test/judgment-left.test.ts` for the module's. | the `check:` lines of `## Rule changes`, and phase 2 |
| H3 | **What phase 1's module gives:** `apps/desktop/src/daemon/judgment-left.ts` takes a record's text, and `apps/desktop/src/daemon/chain/inspector-ruling.ts` holds the reading of a ruling. `recordJudgment` takes the blocks found, so it writes only what is not there and takes back only what it wrote. | phase 2 |

## Rule changes

- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **데몬이 정리, 저울질, 검수자의 질문에 대한 판단을 쓰고 커밋하기 전에 끝났으면, 체인의 다음 실행은 워크트리에 남은 그것에서 이어 가고 다시 묻지 않습니다.** 데몬은 결정과 그 단계를 `decisions.md`에 쓴 다음 커밋하므로, 그 사이에 끝난 데몬은 둘을 워크트리에 남깁니다. 답을 다시 받으면 질문 하나에 결정이 둘 남고, 첫 결정의 `heavy:` 줄이 맡긴 머지를 붙들 수 있으며, 그사이 사람이 첫 결정을 뒤집었거나 그 단계를 끝냈다고 표시했을 수도 있습니다. 그래서 체인은 묻기 전에 워크트리의 기록을 먼저 봅니다. 정리와 저울질은 그 문장이 같은 회차와, 체인이 지금 정리할 것과 같은 지적들을 이름 댈 때 찾은 것으로 보고, 판단은 근거의 첫머리가 질문한 검수 실행을 이름 대는 것으로 찾습니다. 세 판단의 근거는 모두 blob의 짧은 id도 첫머리에 적습니다. blob은 git이 글 하나에 붙이는 이름이고, 여기서는 판단을 물었을 때 브랜치의 head에 있던 회차 기록이나, 검수자의 질문이면 `inspection.md`의 것입니다. 사람이 회차나 검수 실행의 커밋을 브랜치에서 빼면 그 번호는 다시 시작하므로, 체인은 head에 지금도 같은 글이 있을 때만 찾은 판단을 씁니다. 정리와 저울질이면, 후속 이슈를 올리는 단계가 필요한데 기록에 없을 때 그 단계를 쓰고, 결정이 고치기로 하지 않은 지적을 하나하나 그 결정이 정한 대로 닫고, 사람이 두 블록에 남긴 말과 함께 커밋합니다. 검수자의 질문에 대한 판단은 닫을 지적도, 그런 단계도 없으므로 있는 그대로 커밋합니다. 모든 지적을 고치기로 한 정리나 저울질은 닫을 지적이 없어 워크트리에 있는 그대로 효력이 있습니다. 그래서 체인은 그 회차가 다음으로 빚진 일, 곧 수정 단계나 그보다 앞서는 판단으로 이어 가고, `decisions.md`를 담는 다음 커밋이 결정도 함께 싣습니다. 체인은 이런 결정의 blob을 견주지 않고 회차 번호만으로 알아봅니다. 그래서 그런 회차를 브랜치에서 빼는 사람은 `decisions.md`에서 결정도 뺍니다. 다른 커밋이 먼저 블록을 브랜치의 head에 실었으면 체인은 거기서 이어 갑니다. 찾아보았으나 찾지 못한 판단은 처음 시작할 때처럼 묻고, 이전 빌드가 근거에 blob 없이 남긴 판단도 그렇습니다. 사람이 손으로 고쳐, 그 판단이 낼 수 있는 값으로는 설명되지 않는 모양이 된 정리나 저울질도 그렇게 묻습니다. 다만 고친 글이 모든 지적을 고치기로 하면 묻지 않고, 그런 판단처럼 그대로 효력이 있습니다. 정리, 저울질, 검수자의 질문에 대한 판단의 커밋이 실패하면 그 실행은 자신이 쓴 결정과 단계를 `decisions.md`에서 빼고, 찾은 것은 그대로 둡니다.
    check: apps/desktop/test/chain-judgment-cut.test.ts apps/desktop/test/judgment-left.test.ts apps/desktop/test/chain-standing.test.ts apps/desktop/test/judgment-records.test.ts
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **Where a daemon ended after it wrote a settlement, a weighing or a ruling on an inspector's question and before it committed it, the chain's next run goes on from it in the worktree and does not ask again.** The daemon writes the decision and its step into `decisions.md` before the commit that carries them, so a daemon that ends between the two leaves them in the worktree. A second answer would leave two decisions for one question, the first of which can hold a delegated merge by its `heavy:` line, and a person may already have reversed the first decision or marked its step taken. So the chain looks in the worktree's record before it asks. It finds a settlement or a weighing by its sentence, where that names the round and the same findings the chain would settle now, and a ruling by its grounds, whose opening words name the inspection's run that asked. The grounds of each also open with the short id of a blob, git's name for one text: the round's record, or `inspection.md` for a ruling, as the branch's head held it when the judgment was asked. The chain takes a judgment it finds only where the head holds that same text now, because the number of a round or of a run starts again once a person takes its commit off the branch. For a settlement or a weighing it writes the step that files the follow-up issues where one is owed and the record holds none, closes each finding the decision does not leave to fix as the decision settles it, and commits, with what the person wrote on either block. A ruling closes no finding and owes no such step, so the chain commits it as it stands. A settlement or a weighing that leaves every finding to fix closes none, so it stands as the worktree holds it: the chain goes on to what the round owes next, the fix pass or a judgment that comes before it, and the next commit that carries `decisions.md` carries the decision. The chain does not compare its blob, so it is told by its round's number alone, and a person who takes such a round off the branch takes the decision out of `decisions.md` too. Where another commit carried the blocks to the branch's head first, the chain goes on from them there. A judgment it looks for and does not find is asked as at a first start, one that an earlier build left with no blob in its grounds among them, and so is a settlement or a weighing whose block no longer reads as the daemon writes one, as after a rewrite by hand that the values the judgment offers do not explain, unless the rewrite leaves every finding to fix, which stands as such a judgment does. Where the commit of a settlement, a weighing or such a ruling fails, the run takes the decision and the step it wrote out of `decisions.md` and leaves the ones it found.
    check: apps/desktop/test/chain-judgment-cut.test.ts apps/desktop/test/judgment-left.test.ts apps/desktop/test/chain-standing.test.ts apps/desktop/test/judgment-records.test.ts

## Removes

- nothing
  why: a failed commit still takes back what the run wrote, and every case of today holds. The work adds a reading and no gate, check, hook or CI step, so no mechanism goes in return.

## What the daemon could do beyond the issue

- **Keep a stage's finished answer until its commit stands.** A stage that is cut in its commit runs again whole, is paid for again, and leaves each `leaves:` step of its first answer beside the second's. A daemon that kept the answer in its run folder could commit it at the next start. No open issue holds it.
- **Go on from a judgment of the route that was cut.** The next judgment is asked, and then refused over the uncommitted routing, so a person has to put the file right. No open issue holds it.
- **Leave a block a person's word stands on when a commit fails.** The word can be written while the judgment's commit waits for its turn, and the take-back removes the block with the word. No open issue holds it.

Amended 2026-12-24 by the orchestrator, by phase 1 (`trail/phases/phase-1.md`): how a settlement or a weighing is recognised, in `frame/plan.md` *Alternatives considered* and in both items of `## Rule changes`.

Amended 2026-12-24 by the orchestrator, by phase 2 (`trail/phases/phase-2.md`): where the search for a ruling stands, and the words of both items of `## Rule changes` on a ruling's opening and on a rewrite by hand.

Amended 2026-12-24 by the orchestrator, by round 1 (`trail/rounds/round-1.md`): H1 names the text a judgment was made on.

Framed 2026-12-24 by framer, before the build.
