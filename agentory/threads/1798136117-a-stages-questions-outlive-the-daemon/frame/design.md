# Design: a stage's questions outlive the daemon (#1969)

The tree as read at `c81c330f179f13a181eb3ef2b2f0c7459efea620`.

The files #1940 adds or changes were read on its branch on 2026-12-25, where its work stood under its last inspection. #1977's rule on a change of `decisions.md` was read in its frame on the same day. The build takes both from the base once they are on it.

## Scope

"A stage's question" is an `asks:` block in the answer of a stage of the daemon's chain other than the inspection. "The ruling" is the orchestrator's stage that decides a stage's questions. "The kept commit" is the file #1940 keeps of a stage's commit until it stands. "The order" is what says which step a work item's records owe.

In:

1. **Each question a stage asks is committed before its ruling is asked for** (Q1, Q2), as a block of `decisions.md` (H1): in the commit of the stage's record, or in a commit of the record of decisions alone where the stage commits no record (H3).
2. **A ruling names its question in the opening of its grounds** (H2). What tells a question that has its ruling from one that lacks it, and that opening, live in a module of their own, `apps/desktop/src/daemon/chain/stage-questions.ts`.
3. **The order owes the ruling as a step of its own, before every other step, while the record the branch's head holds has a stage's question with no ruling** (H6, Q3 to Q7, Q10). Each reader of the order then answers alike: the daemon's chain runs the ruling (Q3), the inspection read at the head does not hold (Q17), and the chain command of a pane names the step and hands no stage (Q19).
4. **What stood on the questions living in memory goes** (`## Removes`): the hand of a stage's questions from the stage to the ruling inside one run, the ruling the finishing of a kept commit asks for, and the exception that reads a ruling past the hold on a usage limit.
5. The rules of `## Rule changes`, in both editions.

Out:

- **A stage's question asked in a pane.** Its `round` and its passes hand a stage's questions to the pane's session in their output as today and write none into the record (Q12): the session that reads that output is the one that decides them, and a block the pane's ruling does not mark would be ruled on a second time by a daemon's chain that later runs on the branch.
- **A ruling made in a pane.** A pane that meets the step is told that the daemon's chain rules (Q19), as it is told of a frame and of a build. A subcommand that records a pane's ruling is a second writer of H2, which nobody has asked for.
- **The inspector's question.** It stands in `inspection.md`, in the inspection's own commit, and the order already owes its ruling from there (`frame/grounding.md` F2).
- **The pull request check.** It reads no question of `decisions.md` and reads none of H1's blocks (`frame/grounding.md` F8). Its list of what a new record opens with alone gains the new words (Q22). Q16 and Q17 say what follows.
- **What the window draws.** The window is sent no stage's question, and the one sentence the work adds for it stands in `apps/desktop/src/daemon/inspection-state.ts`, which words the inspection's sentences. No path the `screenshots` entry of `Check inputs` selects changes, so the work owes no screenshot run. *What the daemon could do beyond the issue* names the view.

### Where the ruling stands against the rest of the order

| Against | Where the ruling stands |
|---|---|
| A question that parks | Before it. A chain whose record holds both rules first and then rests `parked`, as today the ruling follows its stage at once. |
| An inspection that cleared before the question | Such a question is committed by a pass on line comments, on a failed check or on a merge of the base. Its commit changes `decisions.md` by more than a step left or taken, so by #1977's rule it lapses the inspection for the daemon and for the pull request check, as the ruling's commit does. The ruling comes first, and the order then owes what it owes over those commits (Q16). |
| An inspection that cleared over a question with no ruling | The daemon's chain never comes to one, since it rules before it inspects. A pane's inspection, or an earlier build's, can leave one. The inspection read at the head then does not hold, and a merge the person delegated waits. The pull request check stays cleared (Q17). |
| A merge of the base | The merge neither answers the question nor removes it. Whether git or a crafter made the resolution, the ruling is the first step after it (Q18). A pass on a merge that itself asks commits its questions with its record (Q1, Q8). |
| The person's stop | A chain the person stopped starts no ruling. The question stands in the record, and the first stage of the next start is its ruling. A stop during the ruling ends its session, and the next start asks again (Q7). |
| A hold on the usage limit | The ruling rests as any stage does, and is asked for after the rest (Q7). |

## User scenarios & acceptance *(mandatory)*

"Ends" in the rows Q4 to Q6 covers a kill of the daemon's process and the daemon's own close.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| Q1 the stage's commit holds its questions | Given a stage of the daemon's chain whose answer asks, a build's phase, a round, a fix pass, the pass of a batch of line comments, the pass on a failed check or the pass on a merge of the base, when its record is committed, then that commit holds one block of H1 for each question, in the answer's order. | `apps/desktop/test/chain-stage-questions.test.ts` (H4), for each stage named |
| Q2 a stage that commits no record | Given a stage that asks and commits no record, as a build that left no phase record, then its questions are committed alone under H3's subject, and the step the records owed stays owed after the ruling. | the same file |
| Q3 the order owes the ruling | Given a head whose record holds a stage's question with no ruling (H2), then the step owed is H6's, under every skeleton and before the step `parked`. The daemon's chain asks the orchestrator to rule on the questions of one stage that lack a ruling, the earliest such stage first, and on no other. The ruling's stage is listed, prompted and committed as today, and each decision or step it writes opens its grounds as H2 says. | `apps/desktop/test/chain.test.ts` and `apps/desktop/test/chain-skeletons.test.ts` for the order, `apps/desktop/test/chain-stage-questions.test.ts` for the run |
| Q4 the daemon ends before the ruling starts | Given a daemon that ends after the stage's commit stood and before the ruling's session started, when the next daemon starts the chain, then the chain lists the ruling and runs it, and no second session of the asking stage starts. | `apps/desktop/test/chain-stage-questions.test.ts`, one case by `SIGKILL` of a daemon in its own process |
| Q5 the daemon ends during the orchestrator's session | Given a daemon that ends while the ruling's session works, then the chain lists that ruling as cut, the next start asks for the ruling again, and the record then holds one ruling for each question. | the same file |
| Q6 the daemon ends after the rulings were written | Given a daemon that ends, or a commit that is refused, after the rulings were written into the worktree's `decisions.md` and before a commit holds them, then the next run commits the rulings that stand, asks only for a question whose ruling the worktree's record lacks, and starts no session where none lacks one. | the same file |
| Q7 the ruling fails, is stopped or is held | Given a ruling whose answer does not rule on each question once, a chain the person stops before or during the ruling, or a hold on the account's usage limit, then the chain stops or rests as at any stage, no ruling starts while it is stopped, and the next run asks for the ruling again. | the same file, and a case of `apps/desktop/test/chain-usage-hold.test.ts` |
| Q8 a kept commit | Given a stage's commit that the daemon's end cut or git refused, then the finishing commits the questions with the record, and the ruling follows by Q3. A take-back takes out each question that no commit of the branch holds. A pass on a merge that stands keeps its questions, and they get their ruling. | `apps/desktop/test/chain-stage-cut.test.ts` and `apps/desktop/test/chain-merge-cut.test.ts`, whose cases of #1940's S4 and S9 hold the rulings today |
| Q9 a stage that runs again | Given a record that holds a question of a stage, when a stage that `at:` names alike hands back the same question, its words, its grounds, its options and its default, then the record gains no second block, and a question that has its ruling is not ruled on again. The same words on other grounds are another question, with a block and a ruling of its own: the fix pass of a round and the passes on line comments, on a failed check and on a merge under that round all read `fix-pass <N>`, so the grounds are what tell a question of one from that of another. | `apps/desktop/test/stage-questions.test.ts` and `apps/desktop/test/chain-stage-questions.test.ts` |
| Q10 a stage that failed after its commit | Given a stage whose commit stood and which then failed, as a second pass that left a finding open, then its questions get their ruling at the chain's next run, before the step the records owe. | the same file |
| Q11 a ruling the person reversed | Given a ruling whose decision the person reversed or whose step the person took, then its question still has its ruling. | `apps/desktop/test/stage-questions.test.ts` (H4) |
| Q12 a pane's own stage | Given the chain command's `round` or a pass of it whose answer asks, then the record gains no block of H1 and the command's output hands over the questions as today. | a case of `apps/desktop/test/chain-command-ruling.test.ts` |
| Q13 an earlier build's kept commit | Given a kept commit an earlier build wrote whose `then.asks` holds questions, then this build's finishing writes them into the commit as H1's blocks, and they get their ruling once. | `apps/desktop/test/chain-stage-cut.test.ts` |
| Q14 an earlier build's records | Given a record with no block of H1, and rulings whose grounds hold no opening of H2, then the order owes no ruling. | `apps/desktop/test/stage-questions.test.ts` |
| Q15 the person's words | Given a record that holds a stage's question, then the chain is not parked on it, the daemon sends the window no question for it, and no commit of the person's words counts it. | `apps/desktop/test/chain-stage-questions.test.ts` |
| Q16 a question after a cleared inspection | Given a cleared inspection and a later pass of the daemon's chain that asks, then the inspection reads lapsed at the pass's commit and at the ruling's, the ruling runs before the step those commits owe, and that step is the one owed had the pass asked nothing. | `apps/desktop/test/chain-stage-questions.test.ts`. The check's half is held by #1977's cases of a block added to `decisions.md`, unchanged |
| Q17 a cleared verdict over a question with no ruling | Given a head whose newest verdict clears it and whose record holds a stage's question with no ruling, then the inspection read at the head is `lapsed` with a sentence that names the ruling owed, a merge the person delegated does not go out, and the next run of the daemon's chain rules, after which the inspection is owed on the ruling's commit. | `apps/desktop/test/inspection-state.test.ts` and `apps/desktop/test/chain-stage-questions.test.ts` |
| Q18 a merge of the base | Given a head whose record holds a stage's question with no ruling, when the base is merged into the branch, by git or by a crafter's pass, then the step owed after the merge is the ruling, on the same questions. | `apps/desktop/test/chain-stage-questions.test.ts` |
| Q19 a pane meets the step | Given such a head, then the chain command's `owed` prints H6's step with a sentence that says the daemon's chain rules on a stage's questions and how to start it, and hands no stage. Each subcommand that records a stage refuses, naming the ruling as what the records owe. | `apps/desktop/test/chain-command-ruling.test.ts` |
| Q20 a build that asks and leaves a draft | Given a build that asked, left no phase record and left files no commit holds outside the work item's directory, when the daemon ends or a usage limit holds before the ruling is listed, then a start is taken over those files, the ruling runs first, and the next build of the phase is given them. A file the person changed meanwhile cannot be told from the build's, so the prompt of a build, of a fix pass and of the passes on line comments and on a failed check gives each such path in one wording (`apps/desktop/src/daemon/chain/prompts.ts#draftLines`): the crafter undoes only what is plainly an earlier stage's draft, leaves any other and names it in its final message. A change no commit holds is refused as before after any other finished build, one that asked and closed its phase among them, since that phase's record was committed over a clean tree. | `apps/desktop/test/chain-start-refusal.test.ts` for the start, `apps/desktop/test/chain-stage-questions.test.ts` for the run, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/gate-failure-pass.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts` for the wording |
| Q21 a build that repeats a question | Given a build that asked, left no phase record and got its ruling, when the phase is built again, then that build's prompt gives each such question with its ruling, the person's words where they reversed a decision, and that a step is taken where they took it. Where that build leaves no phase record too and asks only questions its phase asked before in the same words and got ruled on, then its stage fails and the chain stops with a sentence that names them, where the rulings stand and what the person can do before the next start: reverse a decision, take a step and mark it taken, or commit to the branch what the build lacks. That stop is what ends the repeat. It holds on other grounds too, since `build <phase>` names one stage: the question is committed as Q9 says, and the next start has it ruled on first. A question in other words is a new one, and the chain goes on to its ruling. | `apps/desktop/test/chain-prompts.test.ts` and `apps/desktop/test/build-stages.test.ts` for the prompt, `apps/desktop/test/chain-stage-questions.test.ts` for the run |
| Q22 what a new record says it holds | Given a record of decisions the daemon opens, then its opening prose names a question a stage of its chain asked beside the decisions, the batch's questions and the steps, and both readers of a step the inspector left with its verdict, the daemon's and the pull request check's, know that opening. A record an earlier Owlery opened keeps its words, and both readers read it as before. | `apps/desktop/test/left-steps.test.ts`, which gives each text to both readers |

## User flow

The work changes no flow a user follows. A chain that was cut after a stage asked goes on with the ruling where it went on without one, and the person presses nothing more.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **A stage's question in `decisions.md`:** one `aicd` block opened by `ask: <id>`, the id taken as every block of the record takes its id. Its lines, in this order: `ask: <id>`; `asks:` and `grounds:`, each the answer's, on one line; `by:`, the asking role, `crafter` or `proofer`; `at:`, the asking stage as the ruling names it, `build <phase>`, `round <N>` or `fix-pass <N>`, a pass of line comments, of a failed check and of a merge reading `fix-pass` with the round it ran under; then each `option:` line and at most one `default:`, in the form a `question:` block holds them. It holds no `state:` line and no `answer:` line. The reader of a record gives these blocks apart from its questions. | phases 2 and 3; the person who opens the file; an earlier build, whose reader refuses the block's first line (`frame/plan.md` *Operational impact*) |
| H2 | **The opening of a ruling's grounds:** the `grounds:` line of each decision and each step a ruling writes for a question of H1 opens with `On question <id>: `, the id H1's, followed by the orchestrator's grounds. A question has its ruling where the record holds a decision or a step with `by: orchestrator` whose grounds open so, whatever its state. | phases 2 and 3; the chain's next run, which may be a later build's; the person |
| H3 | **The commit of a stage's questions alone:** it holds `decisions.md` alone, under the subject `chore: record the questions a stage asked`, which `apps/desktop/src/daemon/chain/record-names.ts` reads as a commit of the records. | the order's read of the commits after a record, and the person who reads the log |
| H4 | **The names of the new test files:** `apps/desktop/test/chain-stage-questions.test.ts` and `apps/desktop/test/stage-questions.test.ts`. | the `check:` lines of `## Rule changes`, and phases 1 to 3 |
| H5 | **The form of the kept commit:** this build writes the kept commit of #1940 with `form` 2, whose `blocks` may hold a block with `is` reading `ask`, and whose `then.asks` is null. It reads `form` 1 as an earlier build wrote it (Q13). An earlier build removes a file of `form` 2 and runs the stage again, as #1940 has it for a form of another build. | phase 3; the daemon of a later start, which may be an earlier build |
| H6 | **The step of the order:** `ruling`, the first the order asks of, under every skeleton. It is owed where the record of decisions that the branch's head holds has a block of H1 with no ruling by H2. The worktree's copy is not read for it, so a ruling that stands there alone is still to commit (Q6). The chain command's `owed` prints it as `step` with a sentence in `says`, as it prints `frame` and `build`. | phase 3; a pane's session, which reads `owed`'s output; the inspection read at the head |

## Rule changes

- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A question a stage asks is committed before it is ruled on, and the order owes the ruling first while the record holds a stage's question without one.** The daemon writes each question of a stage's answer into `decisions.md` in the commit of the stage's record, or in a commit of its own where the stage commits no record. So an end of the daemon, a ruling that fails and a usage limit that holds the ruling lose no question: the chain's next run reads the questions that lack a ruling and asks the orchestrator for those alone, before any other step. A ruling opens its grounds with the question it rules on, so a ruling that stands in the worktree with no commit is committed as it stands, and its question is not asked again. A question handed back as it stands in the record is not written twice, and the same words on other grounds are another question. A build that asks and leaves no phase record has its phase built again with the rulings in the prompt, over the draft it left. Where that build asks only what the phase's builds were ruled on already, in the same words, the chain stops with a sentence that names the questions, so it does not build the phase without end. A pane's chain command names the step and leaves the ruling to the daemon's chain. The inspector's question stands in `inspection.md` and gets its ruling as before.
    check: apps/desktop/test/chain-stage-questions.test.ts apps/desktop/test/stage-questions.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **단계가 물은 질문은 판단을 받기 전에 커밋되고, 판단을 받지 못한 질문이 기록에 있는 동안 체인은 그 판단부터 돌립니다.** 데몬은 단계의 답에 있는 질문마다 `decisions.md`에 적어 그 단계의 기록 커밋에 싣고, 단계가 기록을 커밋하지 않으면 따로 커밋합니다. 그래서 데몬이 끝나거나, 판단이 실패하거나, 사용량 한도 때문에 판단이 미뤄져도 질문은 사라지지 않습니다. 체인의 다음 실행이 판단이 없는 질문을 읽어, 다른 어느 단계보다 먼저 그 질문만 orchestrator에게 묻습니다. 판단의 근거는 어느 질문에 대한 것인지부터 적으므로, 커밋 없이 워크트리에 남은 판단은 그대로 커밋되고 그 질문은 다시 묻지 않습니다. 기록에 있는 것과 똑같은 질문은 두 번 적지 않고, 같은 말이라도 근거가 다르면 다른 질문으로 봅니다. 빌드가 물어보기만 하고 단계 기록을 남기지 않으면, 데몬은 그 빌드가 남긴 초안 위에서 판단을 프롬프트에 담아 같은 단계를 다시 빌드합니다. 그 빌드가 이미 판단받은 질문만 같은 말로 다시 물으면, 체인은 그 질문을 알리는 문장과 함께 멈춥니다. 그래서 같은 단계를 끝없이 빌드하지 않습니다. 칸의 체인 명령은 그 단계를 알려 줄 뿐 판단은 데몬의 체인에 맡깁니다. inspector의 질문은 `inspection.md`에 있고 전과 같이 판단을 받습니다.
    check: apps/desktop/test/chain-stage-questions.test.ts apps/desktop/test/stage-questions.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A build stage that failed, or that asked a question the person then answers, is built again at the next start, and the prompt names what the phase's earlier stages left, committed or not, as a draft.
  to: A build stage that failed is built again at the next start, and one that asked and left no phase record is built again once its questions have their ruling. The prompt then names what the phase's earlier stages committed, as a draft, and each path no commit holds. Nothing tells a stage's file from one the person changed meanwhile, so the prompt of a build, and of each fix pass, has the crafter undo only what is plainly an earlier stage's draft, leave any other as it stands and name it.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 실패했거나 사람이 답할 질문을 남긴 구현 단계는 다음 시작에서 다시 만들고, 프롬프트는 그 페이즈의 앞 단계가 남긴 것을, 커밋했든 하지 않았든, 초안으로 밝힙니다.
  to: 실패한 구현 단계는 다음 시작에서 다시 만들고, 질문을 남기고 페이즈 기록을 쓰지 않은 구현 단계는 그 질문이 판단을 받은 뒤에 다시 만듭니다. 이때 프롬프트는 그 페이즈의 앞 단계가 커밋한 것을 초안으로 밝히고, 커밋되지 않은 변경이 있는 경로도 하나하나 밝힙니다. 앞 단계가 남긴 파일과 그사이 사람이 바꾼 파일을 구별할 방법은 없습니다. 그래서 구현 단계와 모든 수정 단계의 프롬프트는 앞 단계의 초안임이 분명한 것만 되돌리고, 나머지는 그대로 두고 이름을 밝히라고 crafter에게 말합니다.
- change
  file: docs/aicd.md
  section: The record blocks
  from: A record whose batch held no question for the person holds one block opened by `batch: none`, with its `grounds:`. The daemon alone reads them.
  to: A record whose batch held no question for the person holds one block opened by `batch: none`, with its `grounds:`. A question a stage's answer asked is a block opened by `ask: <id>`, holding `asks:`, `grounds:`, `by:`, which names the role that asked, `at:`, which names the stage as `build <phase>`, `round <N>` or `fix-pass <N>`, any number of `option:` lines and at most one `default:`. It holds no state: its ruling is the decision or the step whose `grounds:` opens with `On question <id>: `. The daemon alone reads them.
- change
  file: docs/aicd.ko.md
  section: 기록의 블록
  from: 묶음에 사람에게 물을 질문이 없었던 기록에는 `batch: none`으로 여는 블록 하나와 그 `grounds:`가 있습니다. 이 블록들은 데몬만 읽습니다.
  to: 묶음에 사람에게 물을 질문이 없었던 기록에는 `batch: none`으로 여는 블록 하나와 그 `grounds:`가 있습니다. 단계의 답이 물은 질문은 `ask: <id>`로 여는 블록이고, `asks:`, `grounds:`, 물은 역할을 적는 `by:`, 단계를 `build <phase>`, `round <N>`, `fix-pass <N>` 가운데 하나로 적는 `at:`, 몇 개든 되는 `option:` 줄, 많아야 하나인 `default:`가 있습니다. 이 블록에는 상태가 없습니다. 그 판단은 `grounds:`가 `On question <id>: `로 열리는 결정이나 단계입니다. 이 블록들은 데몬만 읽습니다.
- change
  file: docs/aicd.md
  section: A work item's directory
  from: each question that parked the work item in an earlier build of Owlery, and each step left for the person, as blocks opened by `decision:`, `question:` or `step:`, each with its `grounds:` and its state, or the one block `batch: none` where the batch held no question
  to: each question that parked the work item in an earlier build of Owlery, each question a stage asked, and each step left for the person, as blocks opened by `decision:`, `question:`, `ask:` or `step:`, each with its `grounds:`, and with its state but for a stage's question, or the one block `batch: none` where the batch held no question
- change
  file: docs/aicd.ko.md
  section: 작업의 디렉터리
  from: Owlery의 이전 빌드에서 작업을 세웠던 질문, 사람의 몫으로 남긴 단계 하나하나. `decision:`, `question:`, `step:`으로 여는 블록이고, 블록마다 `grounds:`와 상태가 있습니다.
  to: Owlery의 이전 빌드에서 작업을 세웠던 질문, 단계가 물은 질문, 사람의 몫으로 남긴 단계 하나하나. `decision:`, `question:`, `ask:`, `step:`으로 여는 블록이고, 블록마다 `grounds:`가 있으며, 단계가 물은 질문을 뺀 블록에는 상태가 있습니다.
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: so an open question or a reversed decision that lapses the inspection in the window leaves the check cleared.
  to: so where the inspected commit already held an open question, a stage's question with no ruling or a reversed decision, and that lapses the inspection in the window, the check stays cleared. One committed after the inspected commit lapses the inspection in the check too, as every other change of the file does.
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: 그래서 창에서 검수의 효력을 잃게 하는 열린 질문이나 뒤집힌 결정이 있어도 검사는 합격으로 남습니다.
  to: 그래서 검수한 커밋에 이미 있던 열린 질문이나 판단 없는 단계의 질문, 뒤집힌 결정 때문에 창에서 검수가 효력을 잃어도 검사는 합격으로 남습니다. 검수한 커밋 뒤에 커밋된 것은 이 파일의 다른 변경과 마찬가지로 검사에서도 검수의 효력을 잃게 합니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A work item's records are the one source of the decisions made for it without asking, of the questions of its batch, and of any question an earlier build parked it with.
  to: A work item's records are the one source of the decisions made for it without asking, of the questions of its batch, of the questions its stages asked, and of any question an earlier build parked it with.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A question holds an id, what is asked, the grounds, its options, its default, and its state.
  to: A question holds an id, what is asked, the grounds, its options, its default, and its state. A question a stage asked holds the role and the stage that asked in place of a state, and its ruling is the decision or the step whose grounds open with its id.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 작업의 기록은 묻지 않고 내린 결정, 그 작업의 묶음에 든 질문, 그리고 앞선 빌드가 그 작업을 멈춰 둔 질문이 있는 단 하나의 자리입니다.
  to: 작업의 기록은 묻지 않고 내린 결정, 그 작업의 묶음에 든 질문, 그 작업의 단계가 물은 질문, 그리고 앞선 빌드가 그 작업을 멈춰 둔 질문이 있는 단 하나의 자리입니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 질문에는 번호, 묻는 내용, 근거, 선택지, 기본값, 상태가 있습니다.
  to: 질문에는 번호, 묻는 내용, 근거, 선택지, 기본값, 상태가 있습니다. 단계가 물은 질문에는 상태 대신 물은 역할과 단계가 있고, 그 판단은 근거의 첫머리에 그 질문의 번호를 적은 결정이나 단계 블록입니다.

## Statements of a rewritten fact

### R1 Where a stage's questions stand until they are ruled on

*Scope* items 1, 3 and 4 change the fact: they stand in the record, and no longer in the daemon's memory alone.

```
git grep -n -E "in memory alone \(.chain/answers|get their ruling|with no session but the ruling|The kinds a stage.s answer holds|answer asks questions is followed|through the ruling the run hands it|before which no question is ruled on|stage.s answer in memory alone" -- docs apps/desktop/src apps/desktop/role-bundle README.md
```

At the commit this file names the search printed the statements of `daemon-chain-stage.ts` and `record-blocks.ts` and the second of `daemon-chain-run.ts`. The others were printed by the same search on #1940's branch on 2026-12-25.

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-chain-stage.ts` "A ruling is read past the hold: the questions it rules on stand in the asking stage's answer in memory alone" | removed, `apps/desktop/src/daemon/daemon-chain-stage.ts`, the row of `## Removes` on the hold |
| `apps/desktop/src/daemon/cut-commit.ts` "Nothing here starts a session but through the ruling the run hands it." | rewritten |
| `apps/desktop/src/daemon/cut-commit.ts` "the questions it asked get their ruling, and it then gives true" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-run.ts` "with no session but the ruling on the questions that stage asked" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-run.ts` "A stage whose answer asks questions is followed" | rewritten |
| `apps/desktop/src/daemon/stage-commit-kept.ts` "What follows a stage's commit: the stop where one is given, before which no question is ruled on" | rewritten |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "its questions get their ruling", in #1940's rule on a kept commit | stands, since the questions still get their ruling |
| `apps/desktop/src/daemon/record-blocks.ts` "The kinds a stage's answer holds. Each is read in an answer and written to" | stands, since the answer's block is still written to no record: H1's block is another kind |

### R2 The kinds of block `decisions.md` holds

H1 changes the fact.

```
git grep -n -E "opened by .decision:., .question:. or .step:.|.decision:., .question:., .step:.으로 여는|A question is a block opened by|질문은 .question: <id>.로 여는" -- docs apps README.md
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *A work item's directory* "as blocks opened by `decision:`, `question:` or `step:`" | rewritten |
| `docs/aicd.ko.md` *작업의 디렉터리* "`decision:`, `question:`, `step:`으로 여는 블록이고" | rewritten |
| `docs/aicd.md` *The record blocks* "A question is a block opened by `question: <id>`" | stands, since a `question:` block is as it was, and the sentence the rule adds follows it |
| `docs/aicd.ko.md` *기록의 블록* "질문은 `question: <id>`로 여는 블록이고" | stands, for the same reason |
| `apps/desktop/src/daemon/decision-record.ts` "Each `aicd` block below is one decision made for this work item", which the search does not print | rewritten, with `apps/desktop/src/daemon/left-steps.ts` and `pr-check/lib/left_steps.py`, which each keep the older openings beside it |

### R3 What the order asks of first

H6 changes the fact: the ruling on a stage's question comes before the question that parks.

```
git grep -n -E "holds an .open. question: the chain is parked|after the question that parks|six things are the orchestrator" -- docs apps README.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/step.ts` "The record holds an `open` question: the chain is parked.", the first item of the order's list | rewritten: the ruling stands before it |
| `apps/desktop/src/daemon/chain/step.ts` "of those steps, after the question that parks" | stands, since the route's rows still change steps after it |
| `apps/desktop/src/daemon/chain/step.ts` "The order is code and six things are the orchestrator agent's", whose sixth is "what a stage's question is decided as" | rewritten, where it says when that ruling is asked for |
| `apps/desktop/test/chain.test.ts`, the titles of the cases that place a step "after the question that parks" | stands, since each such step is still after it |

### R4 What lapses the inspection in the window and leaves the check cleared

*Scope* item 3 changes the fact (Q17).

```
git grep -n -E "an open question or a reversed decision|열린 질문이나 뒤집힌 결정" -- docs apps README.md pr-check
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The three states, as Owlery reads them* "so an open question or a reversed decision that lapses the inspection in the window leaves the check cleared" | rewritten |
| `docs/aicd.ko.md` *Owlery가 읽는 세 상태* "열린 질문이나 뒤집힌 결정이 있어도 검사는 합격으로 남습니다" | rewritten |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the ruling that the finishing of a kept commit asks for | `apps/desktop/src/daemon/cut-commit.ts#CutActs.ruling` | the order owes the ruling from the record once the finishing committed the questions (Q8) |
| the ruling a pass on a merge asks for in its own run | `apps/desktop/src/daemon/daemon-merge-pass.ts#MergePassUses.ruling` | the same, by Q1 and Q3 |
| the exception that reads a ruling past the hold on a usage limit | `apps/desktop/src/daemon/daemon-chain-stage.ts`, the comment "A ruling is read past the hold" and the condition under it | the questions stand in the record, so a ruling that rests is asked after the rest (Q7) |

The work adds no gate, check, hook or CI step, so no mechanism goes in return.

## What the daemon could do beyond the issue

- **Show each question a stage asked beside its ruling in the work item's view.** `docs/aicd.md` *How Owlery runs AICD* says the person reads what was asked and chosen, and today the view shows the ruling alone. With H1 the question stands in the record the daemon already reads. It would cost a field of the lists, a part of the view and its shots.
- **Let a pane's session rule on a recorded question.** The chain command could take the session's ruling and write it with H2's opening, so a branch a person carries on in a pane needs no start of the daemon's chain. It would cost a subcommand, a row of the bundle's document and its cases.
- **Say on the work item's line that a ruling is owed.** The daemon reads the step at each move of the head, so a line could say that a stage's question waits for the orchestrator where no chain runs. It would cost a sentence of the line.

Framed 2026-12-25 by framer, before the build.
