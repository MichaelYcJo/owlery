# Design: a decision reversed after the merge reaches an issue

The tree as read at `8d525a3ee`.

## Scope

In:

1. **A reversal the merged commit does not hold is named as one.** The daemon tells, for each work item whose stored pull request reads merged, which decisions stand `reversed` in the worktree's record and not in the record at the commit GitHub held as the pull request's head when it merged. The subject is new and lives in `apps/desktop/src/daemon/late-reversals.ts`. It reaches the window as H1 (S1 to S5).
2. **The work item's view says so and offers the carry.** The dialog is the one that stands, `apps/desktop/src/renderer/carry.ts` and `apps/desktop/src/renderer/view/carry.ts`, opened from the decision's row in the view as well as from the settle's dialog (S1, S6, S12).
3. **The carry can be made in a work item's worktree.** Where a carry is made, the folder, the branch it must stand on, the trailer and the turn the commit takes, is a subject of its own in `apps/desktop/src/daemon/carry-place.ts`: the main checkout as today, or the worktree of the work item a message names (H2, H3; S6 to S11).
4. **A carry that waited behind one whose issue stands unwritten is told of that issue first**, whatever the checkout holds by then (S13 to S16).
5. **`origin` is read where it is written with an SSH host alias.** The read of the repository `origin` names leaves `daemon-carry.ts` for a module of its own, `apps/desktop/src/daemon/origin-repository.ts` (S17 to S20).
6. **The comments that state the old behaviour.** The one on `mayStand` in `apps/desktop/src/shared/protocol-carry.ts` and the one above the error of a carry in `apps/desktop/src/daemon/daemon-carry.ts` become true through item 4. The head comments of `daemon-carry.ts`, `decision-carry.ts` and `decision-carry-checkout.ts`, the list of the calls of `gh` at the head of `apps/desktop/src/daemon/github.ts`, the comments of `protocol.ts` and `protocol-carry.ts` on the two messages, and the head comments of the two renderer modules name the main checkout or the settle's dialog alone, and are rewritten with the phase that changes the fact.
7. **No chain of the daemon's starts on a work item whose pull request merged** (S22). `apps/desktop/src/shared/new-inspection.ts#inspectionOffer` offers nothing there, so the view draws no "New inspection" and the daemon refuses the press of an earlier window. `apps/desktop/src/daemon/comment-send.ts#sendRefused` refuses a batch of line comments and a hand of what others wrote on the pull request before the batch is committed. `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart`, which every start of the daemon's asks, refuses the rest. The offer and the start give the sentence a change of the route is refused with, and the send says that the comments stay unsent and where to take them. Without it, a chain on the merged branch writes the late reversal as applied, in a commit no pull request carries.

Out, with why:

- **Writing the late reversal into the main checkout or the release's branch.** `frame/grounding.md` *Alternatives dropped* gives the states it fails in.
- **A reversal the merged commit holds.** The settle reads it, keeps the directory and offers the carry in its own dialog. The view offers none, since two offers for one decision can open two issues (S4).
- **A work item whose merge Owlery does not know**: one merged with no pull request, and one whose pull request opened and merged between two looks of the watch. Nothing the daemon stores says that it merged.
- **An archive or a delete made after a late reversal that was not carried.** The view said it before the archive, and a restore brings the offer back (S5). A warning in those two dialogs is an issue of its own (*What the daemon could do beyond the issue*).
- **The two readers that take `github.com` addresses alone**, `copy-source.ts` and `daemon-publish-draft.ts`. They answer other questions and fail with their own sentences (*What the daemon could do beyond the issue*).
- **A stage that a pane's session runs on the merged branch, a chain that was running when the pull request merged, and a chain started before the daemon read the merge.** The first is the person's own act in a terminal, whose order the daemon only prints. The second goes on to its end, and the third runs as it does: the daemon does not read the pull request of a work item while its chain runs, and otherwise reads one whose checks have settled every five minutes. A pane's stage can still write the reversal as applied on the merged branch, in a commit no pull request carries. A chain of the daemon's writes it as applied too, and its pull request stage, which finds no open pull request of the branch, opens a second one that carries it. #1892 holds the two chains.
- **A person who merges the branch into its base again by hand after the reversal.** The base then holds the reversal, and a settle reads it, while the row still says that none does, since the daemon reads the head GitHub merged and never the base.

## User scenarios & acceptance *(mandatory)*

"The merged commit" is the head GitHub held of the pull request when it merged, as the daemon stored it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, a reversal after the merge is said | Given a work item whose pull request merged and whose branch stands in its worktree, when the person reverses a decision in its view, then the row of the decision says, by the daemon's next read of the branches, that the commit that merged does not hold the reversal, so that nothing that merged takes it in and no settle reads it, and offers "Carry to an issue…". The preview says the same sentence and holds no press. | A daemon's case whose branch was merged by squash, and a case of the built app |
| S2, a release already settled | Given the release's settle removed the work item's directory from the main checkout and the remote, when the person reverses and carries, then S1 and S6 hold, since nothing of either reads the main checkout's records. | The daemon's case of S1, after a commit on the base that removes the directory |
| S3, the merged commit is not in the clone | Given GitHub merged a head this clone does not hold, when a decision stands `reversed`, then the row says that Owlery cannot tell whether the merged commit holds the reversal, that the settle's dialog offers the carry where it does, and offers the carry here too. | A daemon's case with a stored head no object has |
| S4, a reversal before the merge | Given the merged commit's record holds the decision `reversed`, then the view reads as today, with no sentence and no press, and a message that asks for its carry in the worktree is refused with a sentence that names the settle's dialog. | A daemon's case |
| S5, archived, deleted by hand, another branch | Given an archived work item whose folder stands, then its preview says the sentence, also after a daemon started again, and offers nothing until it is restored. Given a worktree whose folder is gone or that stands on another branch than the work item's, then a reversal is refused as today and nothing is written, and a carry is refused before `gh` is asked to open or read an issue, with the reason. | Daemon's cases, one for each state |
| S6, the carry from the view | Given a late reversal that a commit of the branch holds, when the person opens the dialog, then it names the repository, holds the draft made from the record at the worktree's commit, and says that the commit lands on the work item's branch and is not pushed. The drafted body says that the commit that merged does not hold the reversal, or that Owlery could not read that commit. When the person carries, then an issue holds the decision, H3 is committed, the row reads "Carried to #<number>" and the sentence and the press are gone. | A daemon's case, a case of the dialog's words, and a case of the built app |
| S7, the reversal is not committed yet | Given the worktree's record holds the reversal and no commit does, as while a session works or a hook refuses, when the dialog opens, then the draft is blocked with a sentence that says that Owlery commits the reversal itself, and asks the person to open the dialog again then. No commit by hand is asked for. | A daemon's case |
| S8, the worktree is at work | Given a chain, a gate, a pane's stage or a working session holds the person's hand acts in the work item, when a draft or a carry is asked, then it is blocked or refused with the sentence the Changes tab holds a commit with. No issue is opened. | A daemon's case with one of them, on the function that stands (`hand-git-act.ts`) |
| S9, the other blocks | Given what blocks a carry in the main checkout today, a commit that moved, a rebase under way, a record that cannot be written back or no git identity, then it blocks a carry in the worktree the same way. | The cases that stand over `decision-carry-checkout.ts`, with one in a worktree |
| S10, opened and not written | Given the issue was opened and the commit in the worktree failed, then the answer names the issue and the next press carries to its number, as in the main checkout. | A daemon's case |
| S11, order and close | A carry in a worktree waits for the commits asked for there before it and holds back those asked for after it. It does not wait for the creations and deletes of the repository. The daemon's close ends its `gh` and its commit and starts none. Two carries of one late reversal from two windows open one issue. | Daemon's cases for two windows and for the close |
| S12, the dialog closes | Given the dialog was opened from the view, when it closes, then the view stands with the keyboard on the row's press where it still stands, and the settle's dialog does not open. A carry that was made, or that ended after the dialog closed, is said in the status line. | A case of the built app |
| S13, told first (#1859) | Given a carry to a new issue waited behind one that opened an issue for the same decision and made no commit, when its turn comes, then it opens none and is told of that issue by its number and address, with `mayStand`, whether or not the checkout moved, changed or stands on no branch by then. | A daemon's case: the first is held in `gh`, the second waits, the checkout moves, `gh` goes on |
| S14, no address | The same as S13 where the first call of `gh` gave no address: the second is told what the first was told, with `mayStand`. | A daemon's case |
| S15, said again | Given S13 or S14, when the second window opens the dialog on that decision again, then the dialog says that sentence again before the next press. | A case of the built app with two windows, or of the dialog that takes the daemon's refusal of S13 |
| S16, a number goes through | Given a carry to a given number waits behind such a one, and the checkout can take it, then it is carried. A carry to a new issue that waits behind both is then told what the checkout says, as today, since the decision is written. | A daemon's case that fails where the refusal reaches a given number, and one for the third carry |
| S17, a host alias (#1857) | Given `origin` reads `git@work:owner/name.git` or `ssh://git@work/owner/name.git`, and the person's SSH configuration leads `work` to a host `gh` knows, when the dialog opens, then it names the repository of that host, and the carry goes there. | A daemon's case with a stand-in `gh` that answers from the remotes of the folder it runs in, and the real run of phase 1 |
| S18, an alias that leads nowhere | Given the alias leads to no host `gh` knows, then the draft is blocked, and the press refused, with a sentence that holds the address as `origin` writes it, the alias in it, and `gh`'s words. | The same case file |
| S19, never another repository | Given the checkout holds `upstream` beside such an `origin`, or a default repository set with `gh`, then neither is read, whether or not the alias resolves. | The same case file, with an `upstream` that resolves and an `origin` that does not |
| S20, other addresses | An `https` address, a folder, a missing `origin`, a login in the address, and a repository renamed on GitHub or with its issues off read as today. | The cases that stand |
| S21, builds of different ages | A window with a daemon of an earlier build is sent no H1 and offers nothing new. A daemon of this build answers a message with no work item as today. | A case of the view's words with the field absent, and the cases that stand |
| S22, no chain after the merge | Given a work item whose pull request merged and whose inspection a late reversal lapsed, then its view offers no "New inspection". When a press of an earlier window, a send of line comments or any other start of its chain reaches the daemon, then it is refused with a sentence that says that the pull request merged, no session starts, nothing is committed, the pending comments stay, and the reversal is still named late. | A daemon's case, and cases of the offer, the send and the start's refusal |

## User flow

The work changes the flow of a person who reverses a decision of a merged work item. Today the row reads "Reversed" and nothing follows. After the work the row says that nothing that merged takes the reversal in and no settle reads it, and offers its carry to an issue, in the dialog the settle's rows open. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `WorkItem` of `apps/desktop/src/shared/protocol-work-item.ts` gains `lateReversals?: { directory: string; decisions: number[]; known: boolean }`. `directory` is the work item's directory from the repository's top, joined with `/`. `decisions` holds, in the record's order, the id of each decision that stands `reversed` in the worktree's record, committed or not, and that the record at the merged commit does not hold `reversed`, a commit with no such record among them. `known` is false where the clone does not hold the merged commit, and `decisions` then holds each decision that stands `reversed`. The field is absent where the stored pull request does not read merged, where no decision is listed, and from a daemon of an earlier build. A daemon that starts reads it again from git and stores nothing. | Phase 3's view and dialog |
| H2 | `draftCarry` and `carryDecision` gain `workItemId?: number`. With it the carry is read and made in that work item's worktree, `directory` must be the work item's own, and the daemon refuses, each with a sentence and before any `gh` that opens or reads an issue: a work item the store does not hold, one with no branch, a stored pull request that does not read merged, a decision H1 does not list, and what S5, S7, S8 and S9 name. Without it both messages mean what they mean today. The answers `carryDraft`, `carried` and `error` keep their fields. What S5, S7, S8 and S9 name reaches a draft as its `blocked` sentence. A place where no carry can be made at all, one of the four before them, reaches it as an `error`, and so does a worktree whose checkout holds no directory of the work item, with the branch named. Where S7 and S8 both hold, S7's sentence is given. Once the issue is open, what holds the person's hand acts is not read again, since an issue cannot be taken back. | Phase 3's dialog; a window of an earlier build, which sends no such field |
| H3 | The commit of a carry in a worktree: the record's path alone, on the work item's branch, `state: carried #<number>` in place of `state: reversed` and every other line as it stood, the subject `chore: carry a reversed decision to #<number>`, the one trailer `AICD-Routing: <the name of the work item's directory>`, the person's git identity, the repository's hooks, and no push. After it the daemon reads the record and H1 again and sends the lists. | The readers of the branch's records and of the commit's trailer; the repository's hooks; the person |
| H4 | The new test files are `apps/desktop/test/origin-repository.test.ts`, `apps/desktop/test/daemon-late-reversals.test.ts` and `apps/desktop/test/late-reversal-carry.test.ts`, the last in the built app. | The `check:` lines of `## Rule changes`; the later phases |

## What the daemon could do beyond the issue

- **Say in the archive and the delete dialogs that a late reversal is not carried.** The daemon knows it from H1 as either dialog's plan is read. No open issue was found that holds it. It is a defect of a loss a person was told of once, and it needs no change here.
- **Read `origin` through its alias in the other two readers.** The dialog of the shared workflows shows no published address, and the publish of a draft whose tag the clone lacks finds no remote, where `origin` holds an alias. The module of *Scope* item 5 is what they could call. No open issue was found that holds it.
- **Offer the late reversal to the person's next work item in place of an issue.** Issue #136 holds the pointing of a reversal at other work items.
- **Read reversals across releases.** Issue #1118 holds it. A reversal carried from a merged branch stands on that branch and in the issue alone, so that reader would have to read the branch or the issue.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: "사람은 저장소의 settle 대화 상자에서 뒤집힌 결정을 이슈로 넘기고"로 시작하는 규칙이 이를 정합니다.
  to: "사람은 저장소의 settle 대화 상자에서 뒤집힌 결정을 이슈로 넘기고"로 시작하는 규칙이 이를 정하고, 머지된 커밋에 없는 뒤집기는 "머지된 커밋에 없는 뒤집기는"으로 시작하는 규칙이 정합니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그 저장소를 읽지 못하거나 저장소가 이슈를 꺼 두었으면 초안이 그렇다고 말하고, 넘기기는 이루어지지 않습니다. 사람은 초안을 고칠 수 있고, 누르기 전에는 기록의 어떤 내용도 기기를 떠나지 않습니다. 누르면 Owlery는 체크아웃과 그 `origin`을 다시 읽고, `origin`이 대화 상자가 이름 붙인 저장소를 더는 가리키지 않거나, 체크아웃이 초안을 읽은 커밋에 서 있지 않거나, 브랜치 위에 있지 않거나, rebase, merge, cherry-pick, revert 가운데 하나가 진행 중이거나, 기록의 경로가 스테이징되었거나 바뀌었거나 추적되지 않는 것으로 나오거나, 그 자리에 Owlery가 글로 온전히 읽을 수 있는 파일이 없거나, 결정의 상태가 `reversed`가 아니거나, git이 커밋에 쓸 이름이나 이메일을 모르면 기록의 어떤 내용도 GitHub에 닿기 전에 넘기기를 거절합니다. 그다음 사람의 `gh`로 그 저장소에 이슈를 열거나, 사람이 번호를 준 그 저장소의 이슈를 읽고 그 이슈에는 아무것도 쓰지 않습니다. GitHub이 다른 곳의 주소로 답한 이슈와 PR의 번호는 거절하고, 닫힌 이슈는 그 제목과 함께 거절합니다. 거기로 넘긴 결정은 어디에서도 기다리지 않기 때문입니다. 마지막으로 블록의 상태를 `carried #<number>`로 쓰고, 기록 파일 하나만 체크아웃의 브랜치에 커밋합니다. 제목은 `chore: carry a reversed decision to #<number>`이고 트레일러는 `AICD-Routing: no work item`이며, 사람의 git 신원과 저장소의 훅을 씁니다. 답은 이슈를 제목과 함께 알려 줍니다. `carried`인 결정은 작업 폴더를 더는 남기지 않으므로 다음 settle이 그 폴더를 지웁니다. 그때 결정은 이슈에 있고, 기록은 저장소의 이력에 있습니다. 이슈는 열렸는데 커밋이 실패하면 기록은 앞 커밋에 담긴 그대로 서 있고 답이 그 이슈를 알려 주므로, 사람은 그 이슈로 넘기면 되고 이슈가 두 번 열리지 않습니다.
  to: SSH가 읽는 `origin`, 곧 `git@<host>:<path>`나 `ssh://<host>/<path>`에는 사람의 SSH 설정에 있는 호스트 별칭이 적혀 있을 수 있습니다. 그래서 Owlery는 그 리모트 하나만 있는 임시 저장소에서 `gh`가 체크아웃의 리모트를 읽는 방식으로 읽게 하고, 다른 리모트가 그 자리를 대신하지 못합니다. 그 저장소를 읽지 못하거나 저장소가 이슈를 꺼 두었으면 초안이 그렇다고 말하고, 넘기기는 이루어지지 않습니다. 사람은 초안을 고칠 수 있고, 누르기 전에는 기록의 어떤 내용도 기기를 떠나지 않습니다. 누르면 Owlery는 체크아웃과 그 `origin`을 다시 읽고, `origin`이 대화 상자가 이름 붙인 저장소를 더는 가리키지 않거나, 체크아웃이 초안을 읽은 커밋에 서 있지 않거나, 브랜치 위에 있지 않거나, rebase, merge, cherry-pick, revert 가운데 하나가 진행 중이거나, 기록의 경로가 스테이징되었거나 바뀌었거나 추적되지 않는 것으로 나오거나, 그 자리에 Owlery가 글로 온전히 읽을 수 있는 파일이 없거나, 결정의 상태가 `reversed`가 아니거나, git이 커밋에 쓸 이름이나 이메일을 모르면 기록의 어떤 내용도 GitHub에 닿기 전에 넘기기를 거절합니다. 그다음 사람의 `gh`로 그 저장소에 이슈를 열거나, 사람이 번호를 준 그 저장소의 이슈를 읽고 그 이슈에는 아무것도 쓰지 않습니다. GitHub이 다른 곳의 주소로 답한 이슈와 PR의 번호는 거절하고, 닫힌 이슈는 그 제목과 함께 거절합니다. 거기로 넘긴 결정은 어디에서도 기다리지 않기 때문입니다. 마지막으로 블록의 상태를 `carried #<number>`로 쓰고, 기록 파일 하나만 체크아웃의 브랜치에 커밋합니다. 제목은 `chore: carry a reversed decision to #<number>`이고 트레일러는 `AICD-Routing: no work item`이며, 사람의 git 신원과 저장소의 훅을 씁니다. 답은 이슈를 제목과 함께 알려 줍니다. `carried`인 결정은 작업 폴더를 더는 남기지 않으므로 다음 settle이 그 폴더를 지웁니다. 그때 결정은 이슈에 있고, 기록은 저장소의 이력에 있습니다. 이슈는 열렸는데 커밋이 실패하면 기록은 앞 커밋에 담긴 그대로 서 있고 답이 그 이슈를 알려 주므로, 사람은 그 이슈로 넘기면 되고 이슈가 두 번 열리지 않습니다. 그 뒤에서 기다리던, 같은 결정을 새 이슈로 넘기려던 요청은 이슈를 열지 않고, 체크아웃에 대한 말보다 먼저 그 이슈를 듣습니다. 그 둘 사이에서 기다리던, 번호로 넘기는 요청이 결정을 써 두었으면 체크아웃이 하는 말을 듣습니다.
- add
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  to: **머지된 커밋에 없는 뒤집기는 작업 화면에서 이슈로 넘깁니다. 그 뒤집기를 커밋한 브랜치를 읽는 settle이 없기 때문입니다.** 작업의 PR이 머지된 것으로 읽히면 데몬은 워크트리의 기록을 GitHub이 머지한 head의 기록과 견줍니다. 앞의 기록에서는 `reversed`이고 뒤의 기록에서는 아닌 결정은 머지된 뒤에 뒤집었거나, 머지되기 전에 뒤집었지만 브랜치를 다시 푸시하지 않은 결정이고, 둘은 똑같이 읽힙니다. 작업 화면과 미리보기는 그 줄에서, 머지된 커밋에 이 뒤집기가 없으므로 머지된 것에는 반영되지 않았고 어느 settle도 읽지 않는다고 말하고, 작업 화면은 거기에 "Carry to an issue…"를 놓습니다. 클론에 머지된 커밋이 없으면 그 줄은 Owlery가 알 수 없다고 말하고, 작업 화면은 그때에도 넘기기를 내놓습니다. 머지된 커밋에 담긴 뒤집기는 settle의 몫이고, 작업 화면은 아무것도 내놓지 않습니다. 넘기기는 settle의 넘기기 대화 상자를 열고, 이슈는 거기서처럼 `origin`이 가리키는 저장소로 갑니다. 워크트리가 서 있는 커밋의 기록을 읽고, 초안은 머지된 커밋을 두고 그 줄이 하는 말을 합니다. 작업의 브랜치에 `carried #<number>`를 커밋하고, 트레일러는 작업 폴더의 이름을 대며, 그 워크트리의 커밋 차례를 따르고, 아무것도 푸시하지 않습니다. 주 체크아웃의 넘기기를 거절하는 것은 여기서도 거절합니다. 워크트리가 없어졌거나, 작업이 보관되었거나, 워크트리가 다른 브랜치에 서 있거나, 기록에 아직 어느 커밋에도 없는 사람의 말이 있거나, 세션이나 체인, 게이트가 그곳에서 사람의 커밋을 막고 있어도 거절합니다. Owlery는 이런 뒤집기를 주 체크아웃에 쓰지 않습니다. 주 체크아웃은 어느 브랜치에나 서 있을 수 있고, 머지를 아직 받지 않았을 수 있으며, 릴리스가 settle된 뒤에는 그 기록이 없기 때문입니다.
    check: apps/desktop/test/daemon-late-reversals.test.ts apps/desktop/test/late-reversal-carry.test.ts apps/desktop/test/view-decisions.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 누르면 검수가 효력을 잃었거나, 가장 새 판정이 `withheld`나 `undecided`이거나, 브랜치에 판정이 없고 그 PR이 열려 있을 때 데몬이 체인을 시작합니다.
  to: 누르면 검수가 효력을 잃었거나, 가장 새 판정이 `withheld`나 `undecided`이거나, 브랜치에 판정이 없고 그 PR이 열려 있을 때 데몬이 체인을 시작합니다. 작업의 PR이 머지되었으면 경로에 남은 단계가 없으므로, 무엇이 시작을 요청하든 데몬은 그 작업에서 체인을 시작하지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그렇지 않으면 묶음은 head에서 기다리고, 작업 항목의 세션이 다음에 돌리는 `owed`가 그 패스를 출력합니다.
  to: 그렇지 않으면 묶음은 head에서 기다리고, 작업 항목의 세션이 다음에 돌리는 `owed`가 그 패스를 출력합니다. 작업 항목의 PR이 머지되었으면 보내기는 거절되고 댓글은 대기 중인 채로 남습니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A reversal that no stage took in is written `carried` by the person's carry, with the issue it went to as `#<number>`, as the rule that opens "A person carries a reversed decision" states.
  to: A reversal that no stage took in is written `carried` by the person's carry, with the issue it went to as `#<number>`, as the rule that opens "A person carries a reversed decision" states, or, for a reversal the merged commit does not hold, as the rule that opens "A reversal the merged commit does not hold" states.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Where that repository cannot be read or has its issues turned off, the draft says so and no carry is made. The person changes the draft, and nothing of the record leaves the machine before a press. At the press Owlery reads the checkout and its `origin` again, and refuses the carry before anything of the record reaches GitHub where `origin` no longer names the repository the dialog named, or where the checkout no longer stands at the commit the draft was read at, stands on no branch, has a rebase, a merge, a cherry-pick or a revert under way, lists the record's path as staged, changed or not tracked, has no file there that Owlery can read whole as text, holds the decision in another state than `reversed`, or where git knows no name or email to commit with. It then opens the issue there through the person's `gh`, or reads there the issue whose number the person gave, into which it writes nothing: it refuses an issue GitHub answers at an address elsewhere, a pull request's number, and an issue that is closed, with the issue's title, since a decision carried there would wait nowhere. Last it writes the block's state as `carried #<number>` and commits the record alone on the checkout's branch, with the subject `chore: carry a reversed decision to #<number>` and the trailer `AICD-Routing: no work item`, under the person's git identity and the repository's hooks, and the answer names the issue with its title. A carried decision no longer keeps its directory, so the next settle removes it: the issue then holds the decision, and the repository's history holds the record. Where the issue was opened and the commit failed, the record stands as the commit before held it and the answer names the issue, so the person carries to that issue and none is opened twice.
  to: An `origin` that SSH reads, `git@<host>:<path>` or `ssh://<host>/<path>`, can name a host alias of the person's SSH configuration, so Owlery has `gh` read it as `gh` reads a checkout's remotes, in a temporary repository whose one remote it is: no other remote can be taken in its place. Where that repository cannot be read or has its issues turned off, the draft says so and no carry is made. The person changes the draft, and nothing of the record leaves the machine before a press. At the press Owlery reads the checkout and its `origin` again, and refuses the carry before anything of the record reaches GitHub where `origin` no longer names the repository the dialog named, or where the checkout no longer stands at the commit the draft was read at, stands on no branch, has a rebase, a merge, a cherry-pick or a revert under way, lists the record's path as staged, changed or not tracked, has no file there that Owlery can read whole as text, holds the decision in another state than `reversed`, or where git knows no name or email to commit with. It then opens the issue there through the person's `gh`, or reads there the issue whose number the person gave, into which it writes nothing: it refuses an issue GitHub answers at an address elsewhere, a pull request's number, and an issue that is closed, with the issue's title, since a decision carried there would wait nowhere. Last it writes the block's state as `carried #<number>` and commits the record alone on the checkout's branch, with the subject `chore: carry a reversed decision to #<number>` and the trailer `AICD-Routing: no work item`, under the person's git identity and the repository's hooks, and the answer names the issue with its title. A carried decision no longer keeps its directory, so the next settle removes it: the issue then holds the decision, and the repository's history holds the record. Where the issue was opened and the commit failed, the record stands as the commit before held it and the answer names the issue, so the person carries to that issue and none is opened twice. A carry of the same decision to a new issue that waited behind such a one opens none, and is told of that issue before it is told anything of the checkout. Where a carry to a number that waited between the two wrote the decision, it is told what the checkout says.
- add
  file: docs/architecture.md
  section: Records are committed to the repository
  to: **A reversal the merged commit does not hold is carried from the work item's view, since no settle reads the branch it is committed on.** Where a work item's pull request reads merged, the daemon compares the record in the worktree with the record at the head GitHub merged. A decision that stands `reversed` in the first and not in the second was reversed after the merge, or before it on a branch that was not pushed again, and the two read the same. The view and the preview say on its row that the commit that merged does not hold the reversal, so nothing that merged takes it in and no settle reads it, and the view offers "Carry to an issue…" there. Where the clone does not hold the merged commit, the row says that Owlery cannot tell, and the view offers the carry too. A reversal the merged commit holds is the settle's, and the view offers nothing for it. The carry opens the dialog of the settle's carry, and the issue goes to the repository `origin` names, as there. It reads the record at the commit the worktree stands at, and its draft says what the row says of the commit that merged. It commits `carried #<number>` on the work item's branch, with the trailer that names the work item's directory, in the turn of that worktree's commits, and pushes nothing. What refuses a carry in the main checkout refuses it there too. So do an archived work item, a worktree that is gone or stands on another branch, a word of the person's in the record that no commit holds yet, and a session, a chain or a gate that holds the person's hand commits there. Owlery writes no such reversal into the main checkout: that checkout can stand on any branch, can lack the merge, and lacks the record once the release was settled.
    check: apps/desktop/test/daemon-late-reversals.test.ts apps/desktop/test/late-reversal-carry.test.ts apps/desktop/test/view-decisions.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A branch a person drives takes its inspection from its pane's chain, or from a press of "New inspection" or "First inspection" in the work item's view, which starts the daemon's chain where the inspection lapsed, where the newest verdict reads `withheld` or `undecided`, or where the branch holds no verdict and its pull request is open.
  to: A branch a person drives takes its inspection from its pane's chain, or from a press of "New inspection" or "First inspection" in the work item's view, which starts the daemon's chain where the inspection lapsed, where the newest verdict reads `withheld` or `undecided`, or where the branch holds no verdict and its pull request is open. The daemon starts no chain on a work item whose pull request merged, whatever asks for the start, since that leaves no step of its route to run.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Otherwise the batch waits at the head, and the next `owed` a session of the work item runs prints its pass.
  to: Otherwise the batch waits at the head, and the next `owed` a session of the work item runs prints its pass. A send is refused where the work item's pull request merged, and its comments stay pending.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 저장소의 settle 대화 상자의 줄에 있는 "Carry to an issue…"로 열립니다.
  to: 저장소의 settle 대화 상자의 줄에 있는 "Carry to an issue…"로 열리고, 작업 화면에서는 머지된 커밋에 뒤집기가 없거나 없을 수 있는 결정의 줄에 있는 같은 조용한 누름으로도 열립니다. 그 누름은 누가 이 뒤집기를 읽는지 말하는 `--ink-muted` 문장 아래에 놓입니다. 작업 화면에서 열리면 머리 아래의 문장은 커밋이 작업의 브랜치에 놓인다고 말하고 settle은 말하지 않습니다. 닫히면 작업 화면으로 돌아가고 키보드는 그 줄의 누름이 아직 있으면 거기에 놓이며, 이루어진 넘기기와, 대화 상자가 닫힌 뒤에 끝난 넘기기의 결과는 상태 줄이 말합니다.
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면의 머지된 작업에는 머지된 커밋에 뒤집기가 없는 결정이 하나 있습니다.** 실행은 앱을 띄우기 전에, 그 결정은 PR이 머지된 커밋보다 먼저 기록에 커밋하고 사람의 뒤집기는 그 커밋 뒤에 커밋합니다. 그래서 PR의 자리에 "Archive"를 내놓는 그 작업의 화면은 결정의 줄에서 머지된 것에는 이 뒤집기가 반영되지 않았고 어느 settle도 읽지 않는다고 말하고, 그 아래에 "Carry to an issue…"를 놓습니다. 실행은 그것을 누르지 않습니다. 뒤집기의 커밋이 합격한 커밋 뒤에 오므로, 그 화면의 검수는 효력을 잃은 것으로 읽히고, PR이 머지되었으므로 화면은 새 검수를 내놓지 않습니다.
    check: apps/desktop/test/screenshots.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: It opens from "Carry to an issue…" on a row of the dialog of a repository's settle.
  to: It opens from "Carry to an issue…" on a row of the dialog of a repository's settle, and from the same quiet press in a work item's view, on the row of a decision whose reversal the merged commit does not hold, or may not hold, under the sentence in `--ink-muted` that says who reads the reversal. Opened from the view, its sentence under the heading says that the commit lands on the work item's branch, and says nothing of the settle. Its close leads back to the view, with the keyboard on the row's press where it still stands, and the status line says the carry that was made, and how one ended whose dialog had closed.
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The scene's merged work item holds a decision whose reversal the merged commit does not hold.** The run commits the decision to its record before the commit its pull request merged at, and the person's reversal after that commit, before the app starts. So its view, which offers "Archive" in the pull request's place, shows on the decision's row the sentence that nothing that merged takes the reversal in and no settle reads it, and "Carry to an issue…" under it, which the run does not press. The reversal's commit follows the cleared one, so the view's inspection reads as lapsed, and the view offers no new one, since the pull request merged.
    check: apps/desktop/test/screenshots.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 사람은 거기서 메시지를 적어 결정을 뒤집고, 그 메시지는 작업의 기록에 남습니다.
  to: 사람은 거기서 메시지를 적어 결정을 뒤집고, 그 메시지는 작업의 기록에 남습니다. 머지된 커밋에 그 뒤집기가 없으면 작업 화면은 머지된 것에 반영되지 않았고 어느 settle도 읽지 않는다고 말하고, 이슈로 넘기는 길을 내놓습니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 검수가 효력을 잃었거나 브랜치의 가장 새 판정이 `withheld`나 `undecided`이면 "New inspection"을 내놓고, 브랜치에 판정이 하나도 없고 그 PR이 열려 있으면, 이를테면 hotfix 브랜치에서는, "First inspection"을 내놓습니다.
  to: 검수가 효력을 잃었거나 브랜치의 가장 새 판정이 `withheld`나 `undecided`이면 "New inspection"을 내놓고, 브랜치에 판정이 하나도 없고 그 PR이 열려 있으면, 이를테면 hotfix 브랜치에서는, "First inspection"을 내놓습니다. PR이 머지된 뒤에는 어느 것도 내놓지 않습니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: A person reverses one there with a message, which the work item's record keeps.
  to: A person reverses one there with a message, which the work item's record keeps. Where the commit that merged does not hold the reversal, the view says that nothing that merged takes it in and no settle reads it, and offers to carry it to an issue.
- change
  file: docs/product.md
  section: The inspection
  from: It offers "New inspection" where the inspection lapsed, or where the newest verdict on the branch reads `withheld` or `undecided`, and "First inspection" where the branch holds no verdict and its pull request is open, as for a hotfix branch.
  to: It offers "New inspection" where the inspection lapsed, or where the newest verdict on the branch reads `withheld` or `undecided`, and "First inspection" where the branch holds no verdict and its pull request is open, as for a hotfix branch. Once the pull request merged it offers neither.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The exception that a waiting carry whose checkout can take none is told of the checkout alone | `apps/desktop/src/daemon/daemon-carry.ts`, its head comment | *Scope* item 4 makes it false. |
| The read of the repository `origin` names, as a method of the carry's subject | `apps/desktop/src/daemon/daemon-carry.ts#goesTo` | `apps/desktop/src/daemon/origin-repository.ts`; the cases of `apps/desktop/test/daemon-carry.test.ts` that hold it through the daemon stay. |

Framed 2026-12-23 by framer, before the build.
