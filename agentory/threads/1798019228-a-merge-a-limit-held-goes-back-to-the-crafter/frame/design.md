# Design: a merge a limit held goes back to the crafter

The tree as read at `8d525a3ee`.

Words used below. The **merge pass** is the crafter's session on a merge of the base that git could not make alone. The chain **rests on the limit** where the store holds its state as `rested` with `waits` as `usage`. The daemon stores that where a usage limit held a stage before it began, or ended it, and the limit names when it resets, but for the two ends of *Scope*, Out 3, on which the chain stops. The **attempt** is the head and the base's commit at which the watch last started a chain for a merge of the base. The watch starts nothing at the same two again.

## Scope

In:

1. **While the chain rests on the limit, the watch hands no merge over, and the pull request says that the merge goes to the crafter** (H1; A1, A4, A6). In `apps/desktop/src/daemon/daemon-bring-up.ts` and `apps/desktop/src/daemon/base-bring-up.ts`.
2. **A start of a chain that rested on the limit forgets the attempt** (A2, A3, A9, A13), so a later read of the watch hands the merge over. In `apps/desktop/src/daemon/daemon-chain-start.ts` and the wiring that names the act.
3. **"Start now" reaches the merge** (H2; A10). The decision stands in `apps/desktop/src/daemon/usage-hold.ts`, and the chain's run in `apps/desktop/src/daemon/daemon-chain-run.ts` asks it.
4. **The prompt of a merge pass names the paths that held an uncommitted change before the merge began** (H3; A8). In `apps/desktop/src/daemon/merge-pass-stages.ts`.
5. **The docstrings that this work makes false, or that are false today.** `runChain` in `apps/desktop/src/daemon/daemon-chain-run.ts` says in two places that the chain rests, and `runMergePass` in `apps/desktop/src/daemon/daemon-merge-pass.ts` says it once. None of them says that the chain stops where the limit names no reset time. The comments on the attempt in `apps/desktop/src/daemon/daemon-bring-up.ts`, and those on how long "Start now" lasts in `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/daemon-usage-hold.ts`, change with items 2 and 3.
6. **Both editions of the architecture document**, by `## Rule changes`.

Out:

1. **A limit that names no reset time.** The chain stops, as `docs/architecture.md` states, because nothing would start it again by itself. The merge stays the person's, with the conflict sentence of today, until the head or the base moves, the person starts the chain or the daemon starts again (A7).
2. **A pass that failed for another reason**, a session the person, its time limit or its budget stopped among them. It keeps its stop and its attempt (A12).
3. **Taking back a merge under way that git refuses to take back**, as where the pass edited a file again after it had staged it, or edited, without staging it, a file git merged by itself. The merge stays under way for the person, and each start of the chain is refused while it does, with why. The chain does not rest on such a merge: where a usage limit ended the pass, it stops at once with git's words in place of the rest, and so it does where the pass rewrote a commit of the branch, so H1 is not said and the pull request carries the conflict sentence where the merge is still owed. Where the take-back failed for another reason, such as a lock another git held, the chain rests, and its start after the rest tries the take-back again. Where git cannot take it back then either, that start is refused with git's words, and the merge is the person's. Only that start, and the start of a chain the daemon's end cut, take back a merge that stands under way: a start the watch makes for a moved base and a person's press do not, since the person may have resolved it.
4. **How soon the watch reads again.** The merge is handed over at a later read of the watch after the chain's start, and not at the start itself (`frame/plan.md` *Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

Each row starts from a cleared work item whose merge is Owlery's and waits only for the base's tip, and whose merge of the base stops in conflict. Its chain hands such a merge to the crafter, unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 The rest | Given the chain rests on the limit after the merge pass was held or ended, when the watch reads the pull request, then the pull request says H1, no chain starts, the branch and the worktree are left as they are, and the work item holds no turn of its base, so another work item of that base can be brought up | daemon cases, one for a pass held and one for a pass ended |
| A2 The reset | Given A1 and the same head and commit of the base, when the limit no longer holds the chain, then the daemon starts the chain, and a later read of the watch hands the merge to the crafter with no act of the person. The pass, the verifying round and the later steps run as after any merge pass | a daemon case that runs to the pushed merge |
| A3 The hold goes before the reset | Given A1, when the person raises the share at which runs are held, or the work item takes an account that no value holds, then A2 holds from that change on, also where the watch made no read during the rest | the case of A2 takes one of these ways; a case with no read during the rest |
| A4 The base moves during the rest | Given A1, when the base gains a commit that still conflicts, then no chain starts and H1 names the paths of the new conflict. After the rest the crafter is handed the commit the base then holds, unless that commit adds or changes a file at a path where the ended pass left an uncommitted change: git then refuses to begin the merge, and the chain stops with git's words. Where git can merge the new commit alone, the chain starts at once, as today, since that merge needs no session. Where a merge the ended pass began still stands under way, as after a lock, that start is refused and the start after the rest takes the merge back | cases of `BringUpSubject`, and the values in a logic case |
| A5 The head moves during the rest | Given A1, when a commit moves the branch's head, the person's own merge of the base among them, then H1 is not said once the watch reads a head at which the merge is no longer owed, and the chain's next start runs what the records owe there | the cases of the watch and of the chain that stand |
| A6 The daemon starts again | Given A1, when the daemon ends and another starts while the limit holds, then no chain starts, and the pull request says H1 from the watch's first read on. A2 holds from the reset on. A store an earlier build wrote reads the same | a daemon case |
| A7 No reset time | Given a merge pass that a limit ended and that names no reset time, then the chain stops and says so, and the next read at the same head and commit starts nothing and carries the conflict sentence of today | a daemon case |
| A8 A file left by the ended pass | Given a merge pass that the limit ended after it wrote a file no commit holds, when the merge is handed over again, then the prompt names that file as H3 states. A pass that commits it, or undoes it as a stage's draft, makes the merge, and the chain goes on. A path the pass leaves stops the chain, which names it | a daemon case, and a case of the prompt |
| A9 A second limit | Given A2, when a limit holds or ends the pass again, then A1 holds again and the merge goes back after that limit too. Owlery counts no such passes, as it counts none for any other stage | the case of A2 with a second limit |
| A10 "Start now" | Given A1 and the limit still holding, when the person presses "Start now", then a later read hands the merge to the crafter, and no stage of the run that takes it is held. Where a stage of that run reaches the limit, the chain rests again, and the next start is held | a daemon case |
| A11 The person takes the merge | Given A1, when the pull request merges, then the chain stops at its next start with today's sentence. When the person takes the merge back from Owlery, then no merge is handed over and H1 is gone at the next read | the cases of `apps/desktop/test/daemon-usage-hold.test.ts` and `apps/desktop/test/daemon-bring-up.test.ts` that stand |
| A12 A pass that failed | Given a merge pass that ended with no merge and no limit, then the chain stops, and the next read at the same head and commit starts nothing and carries the conflict sentence | the cases of `apps/desktop/test/daemon-merge-pass.test.ts` that stand |
| A13 The start is refused | Given A1, when the limit goes and the chain's start is refused, then the chain stops with why, as today. Each later read asks for the start again: the pull request carries the refusal, and once its cause is gone the merge goes to the crafter | a daemon case, or one of `BringUpSubject` |

## User flow

The work changes no flow a user follows: no press is added, moved or removed.

## What the daemon could do beyond the issue

- **Leave its base's turn to others while a limit holds it.** The daemon knows both facts. This is in scope, as A1.
- **Hand the crafter what the ended pass left.** In scope, as A8.
- **Start first, at a reset, the chain that others wait on.** #1357 holds it.
- **Raise a notification where a merge pass made no merge.** #1721 holds it. A pass that a limit held or ended, and that goes back by itself, should raise none.
- **Read the pull request at once when a chain that rested on the limit has started.** The merge would then not wait for the watch's next read, which can be up to 5 minutes away. No open issue holds it, and the hours of the rest outweigh it here.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The pull request's `held` sentence in A1: `Git cannot merge <base> into the branch alone, as it stops in conflict at <paths>. The merge goes to the work item's crafter once the usage limit its chain waits for lets the chain go on.` The base and the paths are written as the conflict sentence writes them, and ` at <paths>` is left out where git names none. It names no time, because the chain's own sentence does. Where the order of merges is said today after the pull request's sentence, it follows this one too. H1 is said only where the store holds the chain resting on the limit, git stopped that read's test of the merge in conflict, and the chain hands such a merge over. It then comes before the sentence that another work item is ahead. Where the worktree is gone the test cannot run, so H1 is not said. | the person, in the pull request's part of the work item's view |
| H2 | How long "Start now" lasts: the run the press starts, as today; and where that run started no session and came to rest at the end of its route, also the next run of the chain, whoever starts it. It then ends. It stands in the daemon's memory alone. | the person who presses; the chain's stages |
| H3 | A merge pass's prompt names each path outside the work item's directory that the worktree held uncommitted before this hand-over's merge began. It says that an earlier stage may have left them and so may the person, and that no party has read them. It tells the crafter to read each, to commit the change where it belongs to the merge, to undo it where it is plainly a stage's draft, to leave any other as it stands and name it, and to delete no file it cannot tell is a stage's. A path left so stops the chain for the person. Where there is none, the prompt is as today. | the crafter of the merge pass |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: 작업 화면의 "Start now"는 다시 채워지기 전에 시작하면 어떻게 되는지 사람이 읽은 뒤 붙잡힌 체인을 바로 시작하고([docs/design.ko.md 「부분과 그 상태」](design.ko.md#부분과-그-상태)의 "사용 한도의 붙잡기"), 그 누름이 시작한 실행은 붙잡기를 읽지 않습니다.
  to: 작업 화면의 "Start now"는 다시 채워지기 전에 시작하면 어떻게 되는지 사람이 읽은 뒤 붙잡힌 체인을 바로 시작하고([docs/design.ko.md 「부분과 그 상태」](design.ko.md#부분과-그-상태)의 "사용 한도의 붙잡기"), 그 누름이 시작한 실행은 붙잡기를 읽지 않습니다. 한도를 기다린 것이 base의 머지일 때처럼 그 실행이 세션을 하나도 띄우지 않고 경로의 끝에서 쉬면, 체인의 다음 실행도 누가 시작하든 붙잡기를 읽지 않고, 누름의 효력은 그 실행과 함께 끝납니다. 데몬은 이 누름을 메모리에만 두므로, 두 실행 사이에 다시 시작한 데몬은 다음 실행을 여느 실행처럼 붙잡습니다.
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  from: apps/desktop/test/usage-hold.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/view-usage-hold.test.ts apps/desktop/test/chain-usage-hold.test.ts apps/desktop/test/daemon-budgets.test.ts
  to: apps/desktop/test/usage-hold.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/view-usage-hold.test.ts apps/desktop/test/chain-usage-hold.test.ts apps/desktop/test/daemon-budgets.test.ts apps/desktop/test/daemon-merge-pass-limit.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 앞선 작업의 PR이 머지되거나 닫힐 때, 그 체인이 멈출 때, 그 검수가 더는 합격으로 읽히지 않을 때, 그 head의 검사가 실패할 때, 그 검사가 통과했는데도 읽기가 머지하지 않을 때, 그 작업이 보관될 때까지입니다. 데몬은 이 차례를 메모리에만 두므로, 다시 시작한 데몬은 기다리는 첫 작업에 차례를 줍니다. 끝까지 가지 못한 머지는 브랜치의 head나 base의 커밋이 움직인 뒤, 사람이 체인을 시작할 때, 데몬이 다시 시작한 뒤에만 다시 해 봅니다.
  to: 앞선 작업의 PR이 머지되거나 닫힐 때, 그 체인이 멈출 때, 그 검수가 더는 합격으로 읽히지 않을 때, 그 head의 검사가 실패할 때, 그 검사가 통과했는데도 읽기가 머지하지 않을 때, 그 머지가 계정의 사용 한도를 기다린다는 것을 읽기가 알아냈을 때, 그 작업이 보관될 때까지입니다. 데몬은 이 차례를 메모리에만 두므로, 다시 시작한 데몬은 기다리는 첫 작업에 차례를 줍니다. 끝까지 가지 못한 머지는 브랜치의 head나 base의 커밋이 움직인 뒤, 사람이 체인을 시작할 때, 계정의 사용 한도에 쉬던 체인이 시작하거나 그 시작이 거절될 때, 데몬이 다시 시작한 뒤에만 다시 해 봅니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/merge-tree.test.ts apps/desktop/test/base-bring-up.test.ts apps/desktop/test/daemon-bring-up.test.ts apps/desktop/test/daemon-stage-turn.test.ts
  to: apps/desktop/test/merge-tree.test.ts apps/desktop/test/base-bring-up.test.ts apps/desktop/test/daemon-bring-up.test.ts apps/desktop/test/daemon-stage-turn.test.ts apps/desktop/test/daemon-merge-pass-limit.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 브랜치에 머지 전의 head와 base의 커밋을 부모로 둔 머지 커밋이 없을 때, worktree에 작업의 디렉터리 밖에서 어떤 커밋에도 담기지 않은 변경이 있을 때, crafter의 답에 읽히는 설명이 없을 때도 체인은 멈춥니다. 사용량 한도가 패스의 세션을 붙잡았거나 끝냈으면, 체인은 멈추는 대신 한도가 풀릴 때까지 쉬고, 한도가 풀리는 때를 밝히지 않으면 멈추며, 머지는 머지를 만들지 못한 다른 패스 뒤와 같은 때에 다시 시도합니다. 그 밖에는 Owlery가 머지 기록([docs/aicd.ko.md *작업의 디렉터리*](aicd.ko.md#작업의-디렉터리))을 crafter의 세션을 밝히는 trailer와 함께 커밋하고, 그래서 검수는 그 세션을 구현한 세션으로 적습니다. 그 뒤 순서는 누군가 해결한 머지 뒤에 빚지는 것을 그대로 빚집니다([docs/aicd.ko.md *Owlery가 읽는 세 상태*](aicd.ko.md#owlery가-읽는-세-상태)). 프롬프트에 해결이 담기고 머지 기록이 적힌 검증 회차, 기기에서 돌아야 할 때의 전체 검사, 검수, 그리고 head를 push하는 PR 단계입니다. 그 단계 전에는 아무것도 push하지 않습니다. 머지를 만들지 못한 패스는 성사되지 않은 머지와 같은 때에 다시 시도하고, 그때까지 PR은 base와 충돌한 경로를 하나하나 적은 문장을 갖습니다. 데몬은 체인을 시작할 때 자신이 넘기면서 시작한 머지가 진행 중이면 그것을 먼저 되돌리고, 사람이 시작한 머지는 되돌리지 않습니다.
  to: git이 되돌리지 못하면 머지는 그대로 남고, 멈춘 체인의 문장이 git의 말을 전합니다. 브랜치에 머지 전의 head와 base의 커밋을 부모로 둔 머지 커밋이 없을 때, worktree에 작업의 디렉터리 밖에서 어떤 커밋에도 담기지 않은 변경이 있을 때, crafter의 답에 읽히는 설명이 없을 때도 체인은 멈춥니다. 사용 한도가 패스의 세션을 붙잡았거나 끝냈으면 그 패스는 실패한 시도가 아니고, 체인은 멈추는 대신 그 한도에 쉽니다([「사용량 읽기」](#사용량-읽기)). 스테이지한 뒤에 다시 고친 파일처럼 worktree에 있는 것 때문에 git이 머지를 되돌리기를 거절하거나 head가 머지 전의 head를 더는 품지 않으면, 체인은 쉬는 대신 멈추고 그렇게 말합니다. 한도가 다시 채워져도 둘 다 달라지지 않기 때문입니다. 다른 git이 잡은 잠금처럼 다른 까닭으로 되돌리지 못했으면 체인은 쉬고, 쉰 뒤의 시작이 되돌리기를 다시 해 봅니다. 체인이 쉬는 동안 감시의 읽기는 아직 해야 할 머지에 crafter가 필요하면 그 머지를 넘기지 않고 그 작업에 base의 차례를 남기지 않으며, 이때 PR은 base와 충돌한 경로를 하나하나 적고 한도가 체인을 놓아주면 머지가 crafter에게 간다고 말하는 문장을 갖습니다. 체인이 다시 시작한 뒤에는 감시의 이후 읽기가, 머지를 아직 해야 하면 head와 base의 커밋이 그대로여도 넘깁니다. 프롬프트는 작업의 디렉터리 밖에서 머지를 시작하기 전부터 어떤 커밋에도 담기지 않은 변경이 있던 경로를, 끝난 패스가 남긴 파일처럼, 하나하나 적습니다. crafter는 그 변경이 이 머지에 속하면 커밋하고, 단계의 초안임이 분명하면 되돌리고, 그 밖에는 사람의 것일 수 있으므로 그대로 두고 밝힙니다. 그대로 둔 경로가 있으면 위와 같이 체인이 멈춥니다. 머지가 그런 변경을 덮어쓰게 되어 git이 머지를 시작하기를 거절하면, 체인은 git의 말을 전하며 멈춥니다. 패스를 끝낸 한도가 다시 채워지는 시각을 밝히지 않으면 체인은 멈추고, 머지는 머지를 만들지 못한 다른 패스 뒤와 같은 때에 다시 시도합니다. 그 밖에는 Owlery가 머지 기록([docs/aicd.ko.md *작업의 디렉터리*](aicd.ko.md#작업의-디렉터리))을 crafter의 세션을 밝히는 trailer와 함께 커밋하고, 그래서 검수는 그 세션을 구현한 세션으로 적습니다. 그 뒤 순서는 누군가 해결한 머지 뒤에 빚지는 것을 그대로 빚집니다([docs/aicd.ko.md *Owlery가 읽는 세 상태*](aicd.ko.md#owlery가-읽는-세-상태)). 프롬프트에 해결이 담기고 머지 기록이 적힌 검증 회차, 기기에서 돌아야 할 때의 전체 검사, 검수, 그리고 head를 push하는 PR 단계입니다. 그 단계 전에는 아무것도 push하지 않습니다. 머지를 만들지 못했고 그 뒤 체인이 사용 한도에 쉬지 않는 패스는 성사되지 않은 머지와 같은 때에 다시 시도하고, 그때까지 PR은 base와 충돌한 경로를 하나하나 적은 문장을 갖습니다. 사용 한도나 앞선 작업을 기다리며 쉬던 체인을 시작할 때와 이전 데몬이 끝나면서 끊긴 체인을 다시 시작할 때, 데몬은 자신이 넘기면서 시작한 머지가 진행 중이면 그것을 먼저 되돌리고, 사람이 시작한 머지는 되돌리지 않습니다. 사람이 누른 "Start now"도 쉬던 체인의 시작입니다. git이 되돌리지 못하면 그 시작은 git의 말과 함께 거절됩니다. 움직인 base를 두고 감시의 읽기가 하는 시작과 사람의 누름을 비롯한 다른 시작은 사람이 이미 해결했을 수 있으므로 머지를 되돌리지 않습니다. 그런 머지가 진행 중인 동안 그 시작은 까닭을 밝히며 거절됩니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/daemon-merge-pass.test.ts apps/desktop/test/base-bring-up.test.ts apps/desktop/test/daemon-bring-up.test.ts
  to: apps/desktop/test/daemon-merge-pass.test.ts apps/desktop/test/daemon-merge-pass-limit.test.ts apps/desktop/test/daemon-merge-pass-left.test.ts apps/desktop/test/base-bring-up.test.ts apps/desktop/test/merge-pass-stages.test.ts apps/desktop/test/daemon-bring-up.test.ts
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: "Start now" in the work item's view starts a held chain at once, once the person has read what a start before the reset does ([docs/design.md *Components and their states*](design.md#components-and-their-states), *The hold on the usage limit*), and the run the press starts reads no hold.
  to: "Start now" in the work item's view starts a held chain at once, once the person has read what a start before the reset does ([docs/design.md *Components and their states*](design.md#components-and-their-states), *The hold on the usage limit*), and the run the press starts reads no hold. Where that run started no session and came to rest at the end of its route, as where the merge of the base is what waited for the limit, the chain's next run reads no hold either, whoever starts it, and the press ends with that run. The daemon keeps the press in memory alone, so one that starts again between the two runs holds the next run as any other.
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: apps/desktop/test/usage-hold.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/view-usage-hold.test.ts apps/desktop/test/chain-usage-hold.test.ts apps/desktop/test/daemon-budgets.test.ts
  to: apps/desktop/test/usage-hold.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/view-usage-hold.test.ts apps/desktop/test/chain-usage-hold.test.ts apps/desktop/test/daemon-budgets.test.ts apps/desktop/test/daemon-merge-pass-limit.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The others wait with a sentence that names the work item ahead of them, until its pull request has merged or closed, its chain stops, its inspection no longer reads cleared, a check of its head fails, a read finds its checks passed and does not merge it, or it is archived. The daemon keeps that turn in memory, so a daemon that starts again gives it to the first that waits. A merge that did not go through is tried again only once the branch's head or the base's commit has moved, at a person's start of the chain, or after the daemon starts again.
  to: The others wait with a sentence that names the work item ahead of them, until its pull request has merged or closed, its chain stops, its inspection no longer reads cleared, a check of its head fails, a read finds its checks passed and does not merge it, a read finds that its merge waits for its account's usage limit, or it is archived. The daemon keeps that turn in memory, so a daemon that starts again gives it to the first that waits. A merge that did not go through is tried again only once the branch's head or the base's commit has moved, at a person's start of the chain, at a start of a chain that rested on its account's usage limit, one that is refused among them, or after the daemon starts again.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/merge-tree.test.ts apps/desktop/test/base-bring-up.test.ts apps/desktop/test/daemon-bring-up.test.ts apps/desktop/test/daemon-stage-turn.test.ts
  to: apps/desktop/test/merge-tree.test.ts apps/desktop/test/base-bring-up.test.ts apps/desktop/test/daemon-bring-up.test.ts apps/desktop/test/daemon-stage-turn.test.ts apps/desktop/test/daemon-merge-pass-limit.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where the branch holds no merge commit whose parents are the head before the merge and the base's commit, where the worktree holds a change no commit holds outside the work item's directory, and where the crafter's answer holds no account that reads, the chain stops. Where a usage limit held the pass's session or ended it, the chain rests until the limit resets in place of the stop, or stops where the limit names no reset, and the merge is tried again as after any pass that made no merge. Otherwise Owlery commits the merge record ([docs/aicd.md *A work item's directory*](aicd.md#a-work-items-directory)) with the trailer that names the crafter's session, so the inspection names that session among those that built. The order then owes what it owes after any merge a party resolved ([docs/aicd.md *The three states, as Owlery reads them*](aicd.md#the-three-states-as-owlery-reads-them)): a verifying round, whose prompt holds the resolution and names the merge record, then the gate where one is owed on the machine, the inspection and the pull request stage, which pushes the head. Nothing is pushed before that stage. A pass that made no merge is tried again as a merge that did not go through is, and until then the pull request carries the sentence that names the base and each path in conflict. A daemon that starts a chain on a merge under way that its hand-over started takes that merge back first, and never one a person started.
  to: Where git does not take it back, the merge stays as it is, and the sentence of a chain that stops gives git's words. Where the branch holds no merge commit whose parents are the head before the merge and the base's commit, where the worktree holds a change no commit holds outside the work item's directory, and where the crafter's answer holds no account that reads, the chain stops. Where a usage limit held the pass's session or ended it, the pass is no failed try, and the chain rests on the limit in place of the stop ([*Reading usage limits*](#reading-usage-limits)). Where git refuses to take the merge back over what the worktree holds, such as a file edited after it was staged, or the head no longer holds the head before the merge, the chain stops and says so in place of the rest, since no reset of the limit changes either. Where the take-back failed for another reason, such as a lock another git held, the chain rests, and its start after the rest tries the take-back again. While it rests, a read of the watch that finds a merge still owed that needs the crafter does not hand it over and leaves the work item no turn of its base, and the pull request carries a sentence that names the base and each path in conflict and says that the merge goes to the crafter once the limit lets the chain go on. Once the chain has started again, a later read of the watch hands the merge over where it is still owed, at the same head and commit of the base too, and the prompt names each path outside the work item's directory that held a change no commit holds before the merge began, such as a file the ended pass left, for the crafter to commit where it belongs to the merge, to undo where it is plainly a stage's draft, and otherwise to leave and name, since it may be the person's. A path it leaves stops the chain, as above. Where git refuses to begin the merge, since it would write over such a change, the chain stops with git's words. Where the limit that ended the pass names no reset time, the chain stops, and the merge is tried again as after any pass that made no merge. Otherwise Owlery commits the merge record ([docs/aicd.md *A work item's directory*](aicd.md#a-work-items-directory)) with the trailer that names the crafter's session, so the inspection names that session among those that built. The order then owes what it owes after any merge a party resolved ([docs/aicd.md *The three states, as Owlery reads them*](aicd.md#the-three-states-as-owlery-reads-them)): a verifying round, whose prompt holds the resolution and names the merge record, then the gate where one is owed on the machine, the inspection and the pull request stage, which pushes the head. Nothing is pushed before that stage. A pass that made no merge, and after which the chain does not rest on a usage limit, is tried again as a merge that did not go through is, and until then the pull request carries the sentence that names the base and each path in conflict. A start of a chain that rested on the usage limit or on the work it is built after, a person's "Start now" among them, and a daemon's start of a chain that the end of the daemon before it cut, first take back a merge under way that the hand-over started, and never one a person started. Where git does not take it back, the start is refused with git's words. Every other start, a read of the watch for a moved base and a person's press among them, takes no merge back, since the person may have resolved it: while such a merge stands under way the start is refused, with why.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/daemon-merge-pass.test.ts apps/desktop/test/base-bring-up.test.ts apps/desktop/test/daemon-bring-up.test.ts
  to: apps/desktop/test/daemon-merge-pass.test.ts apps/desktop/test/daemon-merge-pass-limit.test.ts apps/desktop/test/daemon-merge-pass-left.test.ts apps/desktop/test/base-bring-up.test.ts apps/desktop/test/merge-pass-stages.test.ts apps/desktop/test/daemon-bring-up.test.ts

## Removes

- nothing
  why: the conflict sentence stays for A7 and A12, and no case is deleted.

Framed 2026-12-23 by framer, before the build.
