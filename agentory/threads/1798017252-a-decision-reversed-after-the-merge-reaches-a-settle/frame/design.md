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

Out, with why:

- **Writing the late reversal into the main checkout or the release's branch.** `frame/grounding.md` *Alternatives dropped* gives the states it fails in.
- **A reversal the merged commit holds.** The settle reads it, keeps the directory and offers the carry in its own dialog. The view offers none, since two offers for one decision can open two issues (S4).
- **A work item whose merge Owlery does not know**: one merged with no pull request, and one whose pull request opened and merged between two looks of the watch. Nothing the daemon stores says that it merged.
- **An archive or a delete made after a late reversal that was not carried.** The view said it before the archive, and a restore brings the offer back (S5). A warning in those two dialogs is an issue of its own (*What the daemon could do beyond the issue*).
- **The two readers that take `github.com` addresses alone**, `copy-source.ts` and `daemon-publish-draft.ts`. They answer other questions and fail with their own sentences (*What the daemon could do beyond the issue*).

## User scenarios & acceptance *(mandatory)*

"The merged commit" is the head GitHub held of the pull request when it merged, as the daemon stored it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, a reversal after the merge is said | Given a work item whose pull request merged and whose branch stands in its worktree, when the person reverses a decision in its view, then the row of the decision says, by the daemon's next read of the branches, that the work item had merged by then, so that no stage takes the reversal in and no settle reads it, and offers "Carry to an issue…". The preview says the same sentence and holds no press. | A daemon's case whose branch was merged by squash, and a case of the built app |
| S2, a release already settled | Given the release's settle removed the work item's directory from the main checkout and the remote, when the person reverses and carries, then S1 and S6 hold, since nothing of either reads the main checkout's records. | The daemon's case of S1, after a commit on the base that removes the directory |
| S3, the merged commit is not in the clone | Given GitHub merged a head this clone does not hold, when a decision stands `reversed`, then the row says that Owlery cannot tell whether the merged commit holds the reversal, that the settle's dialog offers the carry where it does, and offers the carry here too. | A daemon's case with a stored head no object has |
| S4, a reversal before the merge | Given the merged commit's record holds the decision `reversed`, then the view reads as today, with no sentence and no press, and a message that asks for its carry in the worktree is refused with a sentence that names the settle's dialog. | A daemon's case |
| S5, archived, deleted by hand, another branch | Given an archived work item whose folder stands, then its preview says the sentence, also after a daemon started again, and offers nothing until it is restored. Given a worktree whose folder is gone or that stands on another branch than the work item's, then a reversal is refused as today and nothing is written, and a carry is refused before `gh` is asked to open or read an issue, with the reason. | Daemon's cases, one for each state |
| S6, the carry from the view | Given a late reversal that a commit of the branch holds, when the person opens the dialog, then it names the repository, holds the draft made from the record at the worktree's commit, and says that the commit lands on the work item's branch and is not pushed. The drafted body says that the work item had merged when the person reversed the decision. When the person carries, then an issue holds the decision, H3 is committed, the row reads "Carried to #<number>" and the sentence and the press are gone. | A daemon's case, a case of the dialog's words, and a case of the built app |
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

## User flow

The work changes the flow of a person who reverses a decision of a merged work item. Today the row reads "Reversed" and nothing follows. After the work the row says that nobody reads the reversal and offers its carry to an issue, in the dialog the settle's rows open. The work owes `user-flow.md`.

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
  file: docs/architecture.md
  section: Records are committed to the repository
  from: as the rule that opens "A person carries a reversed decision" states.
  to: as the rule that opens "A person carries a reversed decision" states, or, for a reversal made after the work item merged, as the rule that opens "A reversal made after the merge" states.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: "사람은 저장소의 settle 대화 상자에서 뒤집힌 결정을 이슈로 넘기고"로 시작하는 규칙이 이를 정합니다.
  to: "사람은 저장소의 settle 대화 상자에서 뒤집힌 결정을 이슈로 넘기고"로 시작하는 규칙이 이를 정하고, 작업이 머지된 뒤에 뒤집은 결정은 "머지된 뒤에 뒤집은 결정은"으로 시작하는 규칙이 정합니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Where that repository cannot be read or has its issues turned off, the draft says so and no carry is made.
  to: An `origin` that SSH reads, `git@<host>:<path>` or `ssh://<host>/<path>`, can name a host alias of the person's SSH configuration, so Owlery has `gh` read it as `gh` reads a checkout's remotes, in a temporary repository whose one remote it is: no other remote can be taken in its place. Where that repository cannot be read or has its issues turned off, the draft says so and no carry is made.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그 저장소를 읽지 못하거나 저장소가 이슈를 꺼 두었으면 초안이 그렇다고 말하고, 넘기기는 이루어지지 않습니다.
  to: SSH가 읽는 `origin`, 곧 `git@<host>:<path>`나 `ssh://<host>/<path>`에는 사람의 SSH 설정에 있는 호스트 별칭이 적혀 있을 수 있습니다. 그래서 Owlery는 그 리모트 하나만 있는 임시 저장소에서 `gh`가 체크아웃의 리모트를 읽는 방식으로 읽게 하고, 다른 리모트가 그 자리를 대신하지 못합니다. 그 저장소를 읽지 못하거나 저장소가 이슈를 꺼 두었으면 초안이 그렇다고 말하고, 넘기기는 이루어지지 않습니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: so the person carries to that issue and none is opened twice.
  to: so the person carries to that issue and none is opened twice. A carry of the same decision to a new issue that waited behind such a one opens none, and is told of that issue before it is told anything of the checkout. Where a carry to a number that waited between the two wrote the decision, it is told what the checkout says.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 사람은 그 이슈로 넘기면 되고 이슈가 두 번 열리지 않습니다.
  to: 사람은 그 이슈로 넘기면 되고 이슈가 두 번 열리지 않습니다. 그 뒤에서 기다리던, 같은 결정을 새 이슈로 넘기려던 요청은 이슈를 열지 않고, 체크아웃에 대한 말보다 먼저 그 이슈를 듣습니다. 그 둘 사이에서 기다리던, 번호로 넘기는 요청이 결정을 써 두었으면 체크아웃이 하는 말을 듣습니다.
- add
  file: docs/architecture.md
  section: Records are committed to the repository
  to: **A reversal made after the merge is carried from the work item's view, since no settle reads the branch it is committed on.** Where a work item's pull request reads merged, the daemon compares the record in the worktree with the record at the head GitHub merged. A decision that stands `reversed` in the first and not in the second is said in the view to be read by no stage and no settle, and its row offers "Carry to an issue…". Where the clone does not hold the merged commit, the row says that Owlery cannot tell, and offers it too. A reversal the merged commit holds is the settle's, and the view offers nothing for it. The carry is the one of the settle's dialog, with the same draft, repository and refusals, but it reads the record at the worktree's commit and commits `carried #<number>` on the work item's branch, with the trailer that names the work item's directory, in the turn of that worktree's commits. It is refused while a session, a chain or a gate holds the person's acts there. Owlery writes no late reversal into the main checkout: that checkout can stand on any branch, can lack the merge, and lacks the record once the release was settled.
    check: apps/desktop/test/daemon-late-reversals.test.ts apps/desktop/test/late-reversal-carry.test.ts
- add
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  to: **머지된 뒤에 뒤집은 결정은 작업 화면에서 이슈로 넘깁니다. 그 결정을 커밋한 브랜치를 읽는 settle이 없기 때문입니다.** 작업의 PR이 머지된 것으로 읽히면 데몬은 워크트리의 기록을 GitHub이 머지한 head의 기록과 견줍니다. 앞의 기록에서는 `reversed`이고 뒤의 기록에서는 아닌 결정을 두고, 작업 화면은 어느 단계도 어느 settle도 읽지 않는다고 말하고 그 줄에 "Carry to an issue…"를 놓습니다. 클론에 머지된 커밋이 없으면 Owlery가 알 수 없다고 말하고 똑같이 내놓습니다. 머지된 커밋에 이미 담긴 뒤집기는 settle의 몫이고, 작업 화면은 아무것도 내놓지 않습니다. 넘기기는 settle 대화 상자의 것과 초안도, 저장소도, 거절도 같습니다. 다만 워크트리가 서 있는 커밋의 기록을 읽고, 작업의 브랜치에 `carried #<number>`를 커밋하며, 트레일러는 작업 폴더의 이름을 대고, 그 워크트리의 커밋 차례를 따릅니다. 세션이나 체인, 게이트가 그곳에서 사람의 손을 막고 있는 동안에는 거절합니다. Owlery는 늦은 뒤집기를 주 체크아웃에 쓰지 않습니다. 주 체크아웃은 어느 브랜치에나 서 있을 수 있고, 머지를 아직 받지 않았을 수 있으며, 릴리스가 settle된 뒤에는 그 기록이 없기 때문입니다.
    check: apps/desktop/test/daemon-late-reversals.test.ts apps/desktop/test/late-reversal-carry.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: It opens from "Carry to an issue…" on a row of the dialog of a repository's settle.
  to: It opens from "Carry to an issue…" on a row of the dialog of a repository's settle, and from the same quiet press on the row of a decision in a work item's view that the person reversed after the merge, under the sentence in `--ink-muted` that says nobody reads the reversal. Opened from the view it says that the commit lands on the work item's branch, it closes back to the view, and the status line says how the carry ended.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 저장소의 settle 대화 상자의 줄에 있는 "Carry to an issue…"로 열립니다.
  to: 저장소의 settle 대화 상자의 줄에 있는 "Carry to an issue…"로 열리고, 작업 화면에서 사람이 머지된 뒤에 뒤집은 결정의 줄에 있는 같은 조용한 누름으로도 열립니다. 그 누름은 아무도 이 뒤집기를 읽지 않는다고 말하는 `--ink-muted` 문장 아래에 놓입니다. 작업 화면에서 열리면 커밋이 작업의 브랜치에 놓인다고 말하고, 닫히면 작업 화면으로 돌아가며, 넘기기가 어떻게 끝났는지는 상태 줄이 말합니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: A person reverses one there with a message, which the work item's record keeps.
  to: A person reverses one there with a message, which the work item's record keeps. Where the work item had merged by then, the view says that no stage and no settle reads the reversal, and offers to carry it to an issue.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 사람은 거기서 메시지를 적어 결정을 뒤집고, 그 메시지는 작업의 기록에 남습니다.
  to: 사람은 거기서 메시지를 적어 결정을 뒤집고, 그 메시지는 작업의 기록에 남습니다. 그때 작업이 이미 머지되었으면 작업 화면은 어느 단계도 어느 settle도 그 뒤집기를 읽지 않는다고 말하고, 이슈로 넘기는 길을 내놓습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The exception that a waiting carry whose checkout can take none is told of the checkout alone | `apps/desktop/src/daemon/daemon-carry.ts`, its head comment | *Scope* item 4 makes it false. |
| The read of the repository `origin` names, as a method of the carry's subject | `apps/desktop/src/daemon/daemon-carry.ts#goesTo` | `apps/desktop/src/daemon/origin-repository.ts`; the cases of `apps/desktop/test/daemon-carry.test.ts` that hold it through the daemon stay. |

Framed 2026-12-23 by framer, before the build.
