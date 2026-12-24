# Design: a branch's new name reaches the work item's records, or the branch keeps its old one

The tree as read at `84223f7218b81c6ed1642d82905d4782f04383a3`.

Words used below. The **directory** of a work item is `agentory/threads/<id>/`, and its **row** is the `Branch` row of that directory's `routing.md`, by which Owlery finds the directory. The **name** is the new name a rename gave the branch. The name **waits** while the worktree's row holds it and the row in the commit at the branch's head holds another branch. The **pass** is the daemon's repeated try of commits that wait. A **change of the route** is the person's change in the work item's view, which the daemon writes into `routing.md` and commits.

## Scope

1. **A rename of the branch is refused, with nothing changed, where its records could not take the name** (N1 to N6). What finds the records, checks them and writes the row is one subject and gets a module of its own, `apps/desktop/src/daemon/renamed-routing.ts`. The write moves there from `apps/desktop/src/daemon/daemon-work-items.ts`, which keeps the order of the acts. The dialog's plan carries each refusal that a read can give (H1).
2. **A rename whose row could not be written after all says so in its answer** (N7), over the field that the answer has today (H2).
3. **A commit of a change of the route that fails takes back that change alone** (W1 to W3), in `apps/desktop/src/daemon/daemon-route.ts`, with what is taken back decided in `apps/desktop/src/daemon/route-change.ts`.
4. **A running chain commits a name that waits at the top of its turn, and stops where it cannot** (C1 to C9). The act stands in `apps/desktop/src/daemon/daemon-word.ts`, which holds every other try of that commit, its decision in `apps/desktop/src/daemon/word-commit.ts`, and `apps/desktop/src/daemon/daemon-chain-run.ts` gains the call and what follows from its answer.
5. **A press of "Open pull request" opens and ties none while a name waits, and has the name's commit tried at once** (P1 to P4). The refusal is decided in `apps/desktop/src/daemon/pull-request-press.ts`, beside the press's others, and `apps/desktop/src/daemon/daemon-open-pull-request.ts` reads for it and asks for the try.
6. **A judgment of the route that reached the branch's head without what it owed the record of decisions gets it at the chain's next run** (J1 to J3). #1941's work writes the questions of the batch, or the step to look at the change, where the daemon ended before they were written, and only while no commit holds the judgment. Another commit can take `routing.md` to the head first: the name's of item 4, a person's word, or a person's own. The missing part is then written by what the head holds, in `apps/desktop/src/daemon/stages-before-build.ts`, with the functions #1941 left there and in `route-left.ts`, before the chain writes that no batch was owed and before a later stage starts. The questions are written only for a work item that stands in a request, since a question of the batch is answered through its request alone.
7. **The comments and the documents that state the old facts are rewritten in place** (R1 to R4, `## Rule changes`).

Out, with why:

- **A work item whose records an earlier build already left behind under an old name.** Nothing says which directory was its own, and the person's edit of the row repairs it, as today. N6 keeps its rename working.
- **A name that waits when a person removes the folder by hand.** The uncommitted row goes with the folder, as every uncommitted edit does. The view said until then that the name was not committed.
- **A chain that a Claude Code pane carries.** The pane's session makes its commits itself. The daemon commits nothing while that session works, and the view says that the name waits for it.
- **A start of the chain by the daemon once the name it stopped on is committed.** Every stop on a refused commit waits for a person today, and this stop comes before a session is paid for. A chain that went on would meet the same hook at its first stage's commit.
- **How long a hook that does not end holds the daemon's queue.** That is #1935. This work adds no wait to a rename.

## User scenarios & acceptance *(mandatory)*

Unless the row says otherwise, the worktree stands on the work item's branch, and one directory in it names that branch.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| N1 a row that cannot be written | Given a directory whose files cannot be written, when a person renames the work item with its branch, then the rename is answered with an error that names the `routing.md` and why. The branch, the row, the title and the lists stay as they were. Once the cause is gone, the same rename is carried out | a daemon case with a real folder that refuses the write, in place of the case of `apps/desktop/test/daemon-branch-name.test.ts` that holds the opposite |
| N2 a row Owlery does not write | Given a `routing.md` or a folder above it that is a link, which the rename reads as the pull request's check does, or a row that cannot hold the name, then the rename is refused as in N1 | cases of the module |
| N3 the folder is gone | Given a work item whose folder is gone, by hand or by an archive, and whose branch's head holds a directory that names the branch, when a person asks for the plan of the rename or sends it, then both are refused with a sentence that names the folder. Once the worktree stands there again, its records are found, and the same rename is carried out | a daemon case |
| N4 the folder holds other files | Given a worktree that stands on another branch, or whose directory was taken out with no commit, while the branch's head holds a directory that names the branch, then the rename is refused with a sentence that names that directory, also where the other branch's checkout holds the directory. A worktree whose `HEAD` is detached is judged by its files alone | a daemon case for the other branch; a case of the module for the other |
| N5 two directories | Given two directories that name the branch, in the worktree or, where the worktree has none, at the branch's head, then the rename is refused with a sentence that names both. Where the branch's head cannot be read, the rename is refused with git's reason | cases of the module |
| N6 nothing names the branch | Given that no directory names the branch, in the worktree or at the branch's head, as on the direct route, in a repository off the Owl Chain and after an earlier build's lost write, then the rename is carried out as today, with the folder standing or gone | a daemon case for each of the two |
| N7 the write fails after the branch moved | Given that the check passed and the write of the row then fails, then the rename stands, the lists hold the new branch, and the answer `done` says that the `routing.md` still names the old branch, why, and which row to write. Where git also left something unsaid, the answer holds both. Once the person wrote the row, the records are found and the pass commits it. Where the file is gone by then or names another branch, nothing is left to write, and the answer says nothing of it | a case that lets the check pass and refuses the write |
| N8 git refuses the rename | Given that the check passed and git ends the rename with the old name standing, then the row and its text are as they were | the case of `apps/desktop/test/daemon-branch-rename.test.ts` on a hook that does not end, with a directory |
| W1 a rename during a failing commit | Given a change of the route whose commit is held by a hook, when a person renames the branch and the hook then refuses, then the row names the new branch, the rest of `routing.md` stands as before the change, and the records are found. A later pass commits both the name and the change | a daemon case; a probe showed the old name put back (`frame/grounding.md` F3) |
| W2 another edit meanwhile | Given W1 with an edit of another line of `routing.md` in place of the rename, then that edit is not lost: the file stands as the editor left it, and the pass tries the change again over it. A file that already holds the change and its line gains neither twice | rows of the decision's cases |
| W3 a directory the change itself declared | Given a change of the route that declares the work item's directory, and a rename while its commit fails, then no directory of that declaration is left behind under either name | a daemon case |
| C1 before the first stage | Given a name whose commit a hook refused, and the hook then gone, when the chain starts, then the first commit of its run is the name's, before a role session starts. The chain runs to its pull request, and no commit follows the inspector's verdict on the branch but the chain's own records of it | a daemon case that runs to the pull request, with the pass's next try a minute away |
| C2 the commit is refused | Given C1 with the hook still there, then the chain starts no role session, gate or pull request stage and rests `stopped`. Its sentence says that the branch's new name in `routing.md` was not committed and gives git's reason. The view goes on saying that the name waits, and the pass goes on trying. A later start of the chain runs C1 | a daemon case |
| C3 a person's word waits too | Given a word of the person's in `decisions.md` beside the name, then the chain commits `routing.md` alone at C1, and the next stage's commit carries the record, as today | a daemon case |
| C4 a change of the route waits too | Given both, then one commit of `routing.md` carries both, under the change's subject, and none follows for the name. Where the change's commit fails, the name is tried by itself, and C2 holds where that fails too | a daemon case for the first; the second by C2 |
| C5 nothing waits | Given no name that waits, then the chain commits nothing for it, and a word of the person's that waits alone is left to the next stage's commit, as today | the case of `apps/desktop/test/chain-start.test.ts` on a word between two stages |
| C6 a session begins at that moment | Given a session of the work item that begins to work between the top of the turn and the commit, then the chain neither stops nor runs a stage, and waits for the session as at any turn | a case of the decision |
| C7 the daemon ends or starts anew | Given a daemon that ends during that commit, then no failed try is counted, and the next daemon's chain commits the name before its first stage, though no read of the lists ran before it | a daemon case that starts a chain in a new daemon |
| C8 a cleared head | Given an inspection that cleared the head before the name was committed, when a chain starts for the pull request stage alone, then the name is committed, the inspection is owed again, and the chain rests with its sentence that another step is owed. No pull request opens at the head that names the old branch | a daemon case |
| C9 a stage's commit was cut too | Given a name that waits and a stage's commit that the daemon's end cut and #1940 keeps, when the chain starts, then the kept commit is finished first, the name's commit follows it, and the next stage starts after both, with no second session of the cut stage | a daemon case, once #1940 stands in the base |
| J1 a cut judgment and a name that waits | Given a judgment of the route that was cut after `routing.md` and before `decisions.md`, for a work item made from an issue, and a branch's new name that waits, when the chain runs, then the name's commit takes the judgment to the head, the judgment is not asked again, the questions of the batch it owes are written and committed, and the chain rests `parked` for the person's answers | a daemon case |
| J2 another commit took it | Given J1 with no name that waits, and a commit of the person's, or of a person's word, that took `routing.md` to the head, then the same holds. No record says that no judgment was owed | a daemon case for one of the two, a case of the module for the other |
| J3 a judged `direct` | Given a cut judgment of `direct` on a built branch, taken to the head without its step to look at the change, then the step is written before a later stage starts. Where the record holds the step, taken or not, none is added, and the questions of J1 are not added where the record holds a batch | cases of the module, and one through the chain |
| P1 a press at a cleared head | Given a branch that is no hotfix branch, an inspection cleared at a head whose `routing.md` names the old branch, a name that waits and no hook that refuses, when a person presses "Open pull request", then nothing is pushed and `gh` is not called. The refusal stands under the button and says what H4 states. The name is then committed with no wait for the pass's next try, and the view offers "New inspection", whose chain inspects the new head and opens the pull request where the route's destination has it do so | a daemon case, with the pass's next try a minute away and a stand-in for `gh` that lists its calls |
| P2 the commit is refused again | Given P1 with the hook still there, then the press is refused in the same way, the inspection stays cleared, and the view says that the name waits and gives git's reason. Each further press is refused until a commit holds the name | a daemon case |
| P3 a hotfix branch | Given a name that waits on a hotfix branch with no cleared inspection, then the press is refused as in P1, and the sentence says to press again. Once the name is committed, the next press opens the pull request at the head that names the new branch | a daemon case |
| P4 the press cannot tell, or nothing waits | Given a read of the head's `routing.md` that fails, then the press is refused with git's reason. Given no name that waits, or no directory that names the branch, then the press does what it does today | cases of the decision; the standing cases of `apps/desktop/test/daemon-open-pull-request.test.ts` |

## User flow

No flow of steps changes, so no `user-flow.md` is owed. A person reads a refusal in the rename dialog and under "Open pull request", and a chain's stop, each where such sentences already stand.

## Data & interfaces

No message, field or stored value is added.

| # | Handover | Read by |
|---|---|---|
| H1 | **The refusal of a rename.** Where a read alone shows it (N2 to N5), `renamePlan` carries it in `blocked`, after every reason git's own plan gives, with `branch` as that plan names it. `renameWorkItem` reads the same again and answers `error` with the same sentence. Only `renameWorkItem` tries the write (N1), by writing `routing.md` once with the text it holds, through the writer of the records, before git is asked. Each sentence names the file, the directory or the folder it is about by its path, says why, and says what lets the rename through. A rename of the name alone reads none of this | the window's rename dialog, of this build and of an earlier one |
| H2 | **`done.said` of a rename** holds the sentence of N7, after git's own where both stand | the window's notice |
| H3 | **The name's commit in a chain** is the commit that the pass makes: `routing.md` alone, the subject `chore: name the renamed branch in the work item's routing`, the trailer `AICD-Routing: <directory name>`. A refused one counts as a failed try, so `WorkItem.wordOwed` reads `waits: "retry"`, `of: "branch"` where no word waits, and the pass's growing wait goes on from it | the build stage's read of its phase's commits, the pull request check, the window |
| H4 | **The refusal of a press of "Open pull request"** is the `error` that answers `openPullRequest` today. It says that `routing.md` at the branch's head still names the old branch, that Owlery now tries to commit the new name, and what lets a pull request through: on a hotfix branch, whether or not its head is cleared, a second press once the name is committed, and at a cleared head of any other branch a new inspection once it is, since that commit lapses the cleared one | the window, which shows it under the button |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 데몬은 그런 말과 이름의 목록을 따로 두지 않으므로, 다시 시작한 데몬도 트리에서 하나하나 찾아냅니다.
  to: 데몬의 체인은 커밋되지 않은 새 이름을 다음 차례의 맨 앞에서 head를 읽기 전에 `routing.md`만 담아 커밋하고, 커밋하지 못하면 git이 말한 까닭과 함께 멈춥니다. 그래서 옛 브랜치를 적은 head에서는 어느 단계도, 검수도, PR도 시작하지 않습니다. 데몬은 그런 말과 이름의 목록을 따로 두지 않으므로, 다시 시작한 데몬도 트리에서 하나하나 찾아냅니다.
- add
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  to: **작업의 기록에 새 이름을 적을 수 없으면, 브랜치의 이름을 바꾸는 일은 브랜치를 그대로 둔 채 거절됩니다.** Owlery는 작업의 디렉터리를 그 `routing.md`가 적은 브랜치로 찾으므로, 이름만 바뀌면 작업의 기록이 창에서 사라집니다. 폴더가 없거나 다른 브랜치에 서 있어서 브랜치의 head에 있는 기록을 고쳐 쓸 수 없을 때, 두 디렉터리가 그 브랜치를 적고 있을 때, 파일에 쓸 수 없을 때가 그렇습니다. 읽어서 알 수 있는 까닭은 이름을 바꾸는 대화상자가 누르기 전에 말합니다. 작업의 이름만 바꾸는 일은 거절되지 않습니다. 확인한 뒤에도 쓰기가 실패하면 브랜치는 새 이름을 갖고, 창이 고쳐 쓸 행을 말합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 실패할 때마다 `routing.md`는 쓰기 전대로 되돌리므로, 구현 단계는 커밋되지 않은 라우팅을 만나지 않습니다.
  to: 실패할 때마다 `routing.md`에서 그 바뀜만 되돌리고 그 사이에 적힌 브랜치의 새 이름은 남기므로, 구현 단계는 커밋되지 않은 경로의 바뀜을 만나지 않습니다. 그 사이에 다른 편집이 있었으면 파일을 그대로 두고 다시 시도합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: routing이 어떤 `Destination`을 말하든, 누름은 사람 자신의 행동입니다.
  to: routing이 어떤 `Destination`을 말하든, 누름은 사람 자신의 행동입니다. 브랜치의 새 이름이 아직 커밋되지 않아 head의 `routing.md`가 옛 브랜치를 적고 있으면, 누름은 아무것도 푸시하지 않고 거절하며, 데몬은 곧바로 그 이름을 커밋해 봅니다. PR의 검사는 브랜치 이름으로 routing을 찾으므로 그 head의 PR에서는 찾지 못합니다. 이름을 담은 커밋은 합격을 무효로 하므로, 합격했던 head에서는 새 검수를 거쳐야 PR이 열립니다. hotfix 브랜치에서는 새 검수 없이 다음 누름이 PR을 엽니다.
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **경로에 대한 판단이 결정 기록에 빚진 것을 쓰기 전에 다른 커밋이 그 판단을 브랜치의 head에 실었으면, 데몬의 체인이 다음 실행에서 그것을 써서 커밋합니다.** 데몬은 판단을 `routing.md`에 먼저 쓰고 `decisions.md`에 나중에 쓰므로 그 사이에 끝날 수 있고, 그러면 브랜치의 새 이름을 담는 커밋이나 사람의 말을 담는 커밋, 사람이 직접 만든 커밋이 `routing.md`만 실을 수 있습니다. 체인은 head에 있는 판단이 무엇을 빚졌는지 읽습니다. 요청에 속하고 이슈로 만든 작업이며 routing이 framer를 적지 않았고 기록에 묶음이 없으면 묶음의 질문을, 빌드가 있는 브랜치에서 `direct`로 판단했고 head의 기록에 변경을 살펴보라는 단계가 없으면 그 단계를 빚졌습니다. 이슈를 고르지 않고 이미 있는 브랜치로 만든 작업처럼 요청에 속하지 않은 작업에는 질문을 쓰지 않습니다. 질문 화면은 요청의 질문만 보여 주기 때문입니다. 체인은 뒤따르는 단계를 시작하기 전에, 그리고 빚진 판단이 없었다고 기록하기 전에 그것을 써서 커밋하고, 판단을 다시 묻지 않으며, 질문이 있으면 `parked`로 쉽니다. 어떻게 살펴볼지 orchestrator가 적은 말은 그 단계와 함께 사라졌으므로, 단계는 브랜치의 변경을 베이스와 견주어 읽으라고 말합니다.
    check: apps/desktop/test/stages-before-build.test.ts apps/desktop/test/chain-branch-name.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The daemon keeps no list of them, so a daemon that starts again finds each from the tree.
  to: The daemon's chain commits a new name that waits at the top of its next turn, before it reads the head, in a commit of `routing.md` alone, and stops with git's reason where it cannot. So no stage, no inspection and no pull request starts at a head whose routing names the old branch. The daemon keeps no list of them, so a daemon that starts again finds each from the tree.
- add
  file: docs/architecture.md
  section: Records are committed to the repository
  to: **A rename of a work item's branch is refused, with the branch as it stood, where the work item's records cannot take the new name.** Owlery finds a work item's directory by the branch its `routing.md` names, so a branch that moved alone would take the records out of the window. That holds where the folder is gone or stands on another branch while the branch's head holds the records, where two directories name the branch, and where the file cannot be written. The rename dialog says each reason a read can show before the press. A rename of the work item's name alone is not refused. Where the write fails after that check, the branch has its new name and the window says which row to write.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: with `routing.md` written back as it stood after each failure, so no build stage meets a routing no commit holds.
  to: with the change taken back out of `routing.md` after each failure and a branch's new name written meanwhile kept, so no build stage meets a change of the route no commit holds. Where the file was edited otherwise meanwhile, it stands as edited and the change is tried again over it.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Whatever `Destination` the routing names, the press is the person's own act.
  to: Whatever `Destination` the routing names, the press is the person's own act. Where a branch's new name waits to be committed, so the `routing.md` at the head names the old branch, the press is refused with nothing pushed, and the daemon tries that commit at once. The pull request's check finds the routing by the branch's name and would find none at that head. The commit of the name lapses a cleared inspection, so after a cleared head a new inspection comes before the pull request, except on a hotfix branch, where the next press opens it.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **Where another commit takes a judgment of the route to the branch's head before what the judgment owed the record of decisions was written, the daemon's chain writes and commits it at its next run.** The daemon writes a judgment into `routing.md` first and into `decisions.md` second, so it can end between the two, and a commit of the branch's new name, of a person's word or of the person's own can then carry `routing.md` alone. The chain reads what the judgment at the head owes: the questions of the batch, for a work item that stands in a request and was made from an issue, where its routing names no framer and its record holds no batch, and the step to look at the change, for a judgment of `direct` on a built branch where the record at the head holds no such step. No question is written for a work item in no request, such as one made on a picked branch with no issue named, since the question screen shows the questions of requests alone. The chain writes and commits what is owed before a later stage starts and before it would record that no judgment was owed, does not ask for the judgment again, and rests `parked` on the questions. The orchestrator's own words for how to look were lost with the step, so the step says to read the branch's change against its base.
    check: apps/desktop/test/stages-before-build.test.ts apps/desktop/test/chain-branch-name.test.ts

## Statements of a rewritten fact

### R1 a rename goes on where the row was not written

*Scope* items 1 and 2.

```
git grep -nE "routeRenamed|could not write the routing|not written into the work item's routing|once a person writes|Whether the rename wrote" -- apps/desktop/src apps/desktop/test docs
git grep -nE "Asks what renaming|a rename of the branch that a plan|Answers a (client's )?.planRename" -- apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-work-items.ts`, "Writes a renamed branch's new name into the `Branch` row", with the method under it and its call | removed `apps/desktop/src/daemon/daemon-work-items.ts#routeRenamed` |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "Whether the rename wrote the new branch into the routing" | rewritten |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "Answers a client's `planRename` with what a rename of the work item" | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "Asks what renaming the work item's branch after the name" | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "Gives the work item the name `title`" | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "Answers a `planRename`. `branch` is the branch a rename would give" | rewritten |
| `apps/desktop/test/daemon-branch-name.test.ts`, "is not owed where the rename could not write the routing" | removed `apps/desktop/test/daemon-branch-name.test.ts`, the same case |

### R2 what a work item owes is committed only while its chain does not run

*Scope* item 4.

```
git grep -nE "Where the work item's chain is running|A running chain is at|chain runs or|holds the try|chain is running or a|chain is running\" or" -- apps/desktop/src/daemon/daemon-word.ts apps/desktop/src/daemon/word-commit.ts apps/desktop/src/daemon/word-tries.ts apps/desktop/src/shared/protocol-work-item.ts
git grep -nE "no commit holds yet \(.daemon-route|committed between two stages, before the head" -- apps/desktop/src/daemon/daemon-chain-run.ts
git grep -n "its chain is not running" -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-word.ts`, "Where the work item's chain is running, or a live pane" | rewritten |
| `apps/desktop/src/daemon/daemon-word.ts`, "A running chain is at work in the worktree between two stages too" | rewritten |
| `apps/desktop/src/daemon/word-commit.ts`, "`held` where its chain runs or a session of it works" | rewritten |
| `apps/desktop/src/daemon/word-tries.ts`, "Whether the work item's chain runs and holds the try" | rewritten |
| `apps/desktop/src/daemon/word-tries.ts`, "a session where the work item's chain runs or a" | stands, since the pass still waits for a running chain, and the lists say so until the chain's turn |
| `apps/desktop/src/shared/protocol-work-item.ts`, "chain is running or a session of it is working", and "item's chain is running", in the comment of what an owed commit waits for | stands, for the same reason |
| `apps/desktop/src/daemon/daemon-chain-run.ts`, "It then commits the person's change of the route in", at the top of the run's comment | rewritten |
| `apps/desktop/src/daemon/daemon-chain-run.ts`, "The person's change of the route in the work item's view is committed between two stages" | rewritten |
| `docs/architecture.md` *Records are committed to the repository*, "It commits the record where no session of the work item is working and its chain is not running" | stands, since it speaks of the record, and `## Rule changes` adds the name's own rule before it |

### R3 a failed commit of a change of the route writes the whole file back

*Scope* item 3.

```
git grep -nE "routing.md. (is )?written back as it|no routing that no commit holds|writes .routing.md. back" -- apps/desktop/src apps/desktop/test docs
git grep -n "쓰기 전대로 되돌리므로" -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-route.ts`, "the causes, the worktree's `routing.md` is written back as it stood" | rewritten |
| `apps/desktop/src/daemon/daemon-route.ts`, "The worktree holds no routing that no commit holds" | rewritten |
| `apps/desktop/test/daemon-route-commit.test.ts`, "writes `routing.md` back as it stood where the commit fails" | stands, since nothing else wrote the file in that case |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "with `routing.md` written back as it stood after each failure" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "실패할 때마다 `routing.md`는 쓰기 전대로 되돌리므로" | rewritten |

### R4 what a press of "Open pull request" is refused for

*Scope* item 5.

```
git grep -nE "pressPlan. refuses from them|It refuses where the offer gives nothing|It is refused while the daemon's chain runs or a pane's stage|chain runs or a pane's stage stands, and where git|거절하고, 한 작업의 누름은|daemon's refusal of a press stands" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-open-pull-request.ts`, "`pull-request-press.ts#pressPlan` refuses from them" | rewritten |
| `apps/desktop/src/daemon/pull-request-press.ts`, "It refuses where the offer gives nothing" | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "A person's press of \"Open pull request\" in a work item's view" | rewritten |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "It is refused while the daemon's chain runs or a pane's stage stands", of the press that opens a pull request | stands, since `## Rule changes` adds the new refusal before it |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "거절하고, 한 작업의 누름은", of the same press | stands, for the same reason |
| `docs/architecture.md` and `docs/architecture.ko.md`, the same words of the press of "Merge" | stands: another press, over a pull request that is open |
| `docs/design.md`, "The daemon's refusal of a press stands under the button", of the control that opens a pull request and of the one that retries its stage | stands: the new refusal stands in the same place |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the write of the row in the work items' subject, with its return of `false` that only the log explained | `apps/desktop/src/daemon/daemon-work-items.ts#routeRenamed` | `apps/desktop/src/daemon/renamed-routing.ts`, whose answer reaches the person (H1, H2) |
| the case that a rename goes on over a folder that takes no write | `apps/desktop/test/daemon-branch-name.test.ts`, "is not owed where the rename could not write the routing" | N1 holds the refusal in its place. Its second half, that the pass commits a row a person wrote, is held by N7's case |

## What the daemon could do beyond the issue

- **Start again a chain that stopped on the name's refused commit, once the pass committed it.** It saves a person one start where a hook refused for a moment.
- **Name a work item whose branch no directory names while one names a branch that no longer stands, and offer to write the row.** It would repair what an earlier build's lost write left.

Framed 2026-12-24 by framer, before the build.
