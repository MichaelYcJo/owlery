# Design: 1797934796-a-delegated-merge-waits-while-its-release-closes

The tree as read at `0aeade92a`.

## Scope

A **delegated merge** in this frame is a merge of a work item's pull request that the daemon makes because the person gave it: the work item's route answers `Merge` with `Owlery`, the person chose that in the window, and the base is none of the branches the person merges. A release **holds** while H1 says so, and the **hold** is what that keeps back.

In:

1. **The hold and its judgments live in a module of their own**, `apps/desktop/src/daemon/release-hold.ts`, with its cases in `apps/desktop/test/release-hold.test.ts`. It answers, from values alone, whether a release holds, which release holds the merges into a branch, what the close leaves out (H2) and what the work item is told. The files that read it call it and state none of it again.
2. **Which merges the hold covers.** Each path on which the daemon asks GitHub for a merge, or merges a base, is in this table.

   | Path | Held | Why |
   |---|---|---|
   | The watch's merge of a delegated work item, in `apps/desktop/src/daemon/daemon-pull-request.ts` | yes | It is the merge the issue names. |
   | The same merge after a look finds a pull request a person or a pane opened | yes | It runs through the same read as the watch's. |
   | The bring-up, which merges the base into a work item's branch, in `apps/desktop/src/daemon/daemon-bring-up.ts` | no merge into the release's branch, and none runs for a held work item | It lands nothing in the release's branch. The hold is judged before the base's tip is read, so a held work item is brought up once, after the tag, and not at each move of the branch during the close. |
   | The person's press of "Merge", in `apps/desktop/src/daemon/daemon-merge-pull-request.ts` | no | `docs/aicd.md` *What holds for every workflow* says the press is the person's own merge and names the conditions that hold it. The issue keeps the person's own merge free, and the press is one of the two ways out of the hold. |
   | The person's merge on GitHub | no | The issue's third *Done when* item. |
   | The settle's pull request into the release's branch, in `apps/desktop/src/daemon/daemon-release-settle.ts` | no | It is a step of the close the hold protects. |
   | The release's pull request into the default branch, in `apps/desktop/src/daemon/daemon-release-close.ts` | no | It is a step of the close, and it merges into another branch. |

3. **When the hold begins, stands, is lifted and ends**, as H1 states, written by the close in `apps/desktop/src/daemon/daemon-release-close.ts` and kept by `apps/desktop/src/daemon/releases.ts`.
4. **The watch asks for the hold last of the conditions it reads without GitHub**, after the checks and the decisions the person has not seen, and asks again in the merge's turn, and once more right before the merge, from the store as it then stands. So a work item that waits for something of its own says that first, and a hold stored between the two reads keeps the merge back.
5. **What a held work item says** (H3, H4). Its view gives a sentence that names the release by its version, says that the merge waits for the tag `v<version>`, points to the release's row in the dialog "Open a release" for what the close waits for, and names the ways past it: the person's own merge, by "Merge" or on GitHub, and, while the release's pull request is open, or that of a settle the close still waits for, closing that pull request. Where the close needs nothing of its settle, closing the settle's pull request stops nothing, so the words offer it only for a settle the close waits for. The sentence copies nothing of what the close says, since that changes at each read of the close.
6. **The pull requests that waited are read at once when the hold ends or is lifted**, and go in the order of the daemon's other merges.
7. **The close leaves out what the hold keeps back** (H2), in every reading it takes of the release's work items and of the pull requests open into its branch: the settle's start and merge, the number, the opening of the release's pull request, and the read right before that pull request merges.
8. **A release that holds takes on no issue**, in `apps/desktop/src/daemon/release-take-on.ts`, as a release that reads `closing` takes none.
9. **The line of a held work item** (H4), in `apps/desktop/src/shared/line-state.ts` and `apps/desktop/src/renderer/view/line.ts`. A way back that ends at a cleared line ends at this one too, in `apps/desktop/src/renderer/view/came-back.ts`.
10. **The documents of *Rule changes***, each with its Korean edition.
11. **The scene of the screenshot run holds a work item with such a line**, and the pull request carries the view `inbox` in both appearances.

Out:

- **A settle a person or a plugin runs by hand.** Its pull request declares nothing that tells it from any other one into the branch, so the hold begins at the release's own pull request. `docs/roadmap.md` *Releases and the tracker* says who keeps the freeze until then.
- **A release this daemon does not hold**, opened on another machine (#1727). No record here names it.
- **The number a release takes without the work that merges late** (#1735), and **the merge of a later release's pull request from the integration branch** (#1696). A close that stands long for the second one holds just as long, and says so (A7).
- **Where a held work item belongs once its release closed.** A work item made while the release closes is still listed under that release. The window's grouping is not changed here.
- **A work item on a release branch that takes no further release.** It merges there after the tag, as the issue's second *Done when* item asks, and as it would have merged before.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1, the merge waits | A delegated work item clears, with its checks passed, while the release of its base holds. The daemon asks GitHub for no merge and starts no bring-up, and the work item's line names the release. | A daemon case with two delegated work items and a bare remote, and the line's cases |
| A2, the tag ends it | The release's pull request has merged and the remote holds its tag on the merge commit. The held work items' pull requests are read at once, and merge in the daemon's order, each after the bring-up it then owes. | A daemon case that runs the close to its tag |
| A3, the person's own merge | The person presses "Merge", or merges on GitHub, while the release holds. The press merges as it does without a hold, and a merge on GitHub is recorded as merged. | A case of the press, and a case of the watch's read |
| A4, the close does not wait for what it holds | A delegated work item of the closing release, or of none, is unmerged with its pull request open. The settle is merged, the release's pull request opens and merges, and the tag is pushed. | A daemon case that runs the close beside such a work item |
| A5, person-kept work | A work item of the release whose merge the person kept is unmerged. The close waits for it and names it, as before. | The close's cases |
| A6, a close a person stops | The settle's pull request for the tip, or the release's pull request, reads closed without a merge. The hold is lifted, the waiting pull requests merge, and the close waits for each as for any other work. A later read that starts the settle again, or finds the pull request open again, holds again. | Daemon cases, one for each of the two pull requests |
| A6b, a close that goes on past a closed settle | The settle's pull request for the tip is closed without a merge, and the close needs nothing from it. Before it opens the release's pull request, the release holds again, and a delegated work item that clears then waits for the tag. | A daemon case |
| A6c, a restart after the person's stop | The person closed the settle's pull request, one waiting work item merged and moved the tip, and the daemon starts again. The hold stays lifted, and the close waits for the other work items and names them. | A daemon case that restarts after the tip moved |
| A6d, nothing left to close with | Each merged work item is archived while the release holds. The hold is lifted, and a late delegated work item merges. | A daemon case |
| A7, a close that fails or stands still | A read, a push, a check or a tag fails, a review requests changes, the settler stops, or the person has not merged. The hold stands, and the work item's view gives the sentence of *Scope* item 5, whose two ways out work with no act of the daemon's close. | The module's cases, and a daemon case whose close fails |
| A8, merged with no tag | The person merged the release's pull request and pushed no tag. The hold stands. The sentence says that the tag does not stand on that merge yet, names the press, and does not offer closing a pull request that has merged. | The module's cases |
| A9, a restart | The daemon ends while a release holds, before or after the settle's branch is pushed. The daemon that starts next holds before it makes any merge. | A daemon case that starts again on the stored files |
| A10, a hold stored during a merge's reads | The hold is stored after the watch's first judgment and before its turn. The merge is not asked for. | A daemon case |
| A11, an older build's record | An `open` release with no field of H1 does not hold until its close begins one. A `closing` one with none holds. | The store's cases |
| A12, what cannot be read | `releases.json` does not read, the release's state is one of a later build, or the daemon's options do not turn the close on. No release holds, since nothing here would end it. | The module's cases, and the store's |
| A13, two releases on one branch | Two releases of the repository hold the same branch. The merge waits while either holds, and the release opened first is named. | The module's cases |
| A14, a take-on | The person presses "Hand over" on an `open` release that holds. It is refused with a sentence that names the release and says that it is closing, and nothing is written on GitHub. | The take-on's cases |
| A15, another repository or branch | A work item of another repository, or of another base, clears while the release holds. It merges as before. | The module's cases, and a daemon case |

## User flow

The work changes the flow of a person who gives Owlery a work item's merge: between the cleared inspection and the merge stands a wait for the release, with the person's two ways past it. It owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The field `holdsSince` of a release's `close`**, in `releases.json` and in the release the daemon sends: a number, the daemon's clock in milliseconds when the hold began; `null`, no hold; or absent, as an older build leaves it. **Whether a release holds:** state `closed` or any state this build does not know, no; state `closing`, yes unless the field is `null`; state `opening` or `open`, only where the field is a number. A value that is neither a number nor `null` reads as absent. **Written as a number**, once and kept while it stands, at the read of the close that owes a settle of the tip and whose settle's pull request for it is not closed, before the settler's session starts, before the settle's branch is pushed and before that pull request is merged; and otherwise before the release's pull request is opened or taken. A wait for work, for an open pull request, for the number's judgment, for the person's word on it, or for a version or a kept directory a person mends begins none. **Written as `null`** at the read that finds the settle's pull request for the tip, or the release's pull request, closed without a merge. While the settle's pull request for the tip still reads so, the settle's own steps write no number. While the release's pull request still reads so, nothing writes one. A close that needs nothing more from that closed settle and goes on to open or take the release's pull request writes the number before it does, as any close does: the freeze up to the tag is owed whatever became of the settle's pull request. **Written as `null` too** at a read that finds no work item of the release left that is not archived, except where the release's own pull request waits for the person's merge, which still ends the hold: no close is owed there, so the hold would have no end. This lift names no pull request in `liftedBy`. A late delegated work item then counts again, merges, and the close goes on. **No other result of a read changes it.** Beside it stands the optional field `liftedBy`, `settle` or `release`: which pull request, read closed without a merge, lifted the hold last. It holds over a restart that the settle's lifted it, also once the branch has moved, so a hold the person lifted begins again only at the reads this row names. Where Owlery settles no release of the repository any more, a lifted hold begins again while the release's pull request is open, where the person kept the release's merge. Where the merge is Owlery's it begins once the close is owed, since a hold begun by the setting alone would leave out the open work the person stopped the close for. A build before this work keeps the field and reads past it. | Phases 2 and 3, and a later daemon through `releases.json` |
| H2 | **What a holding release leaves out**: each work item of the repository that is not archived, is not merged, has the release's branch as its base and has a delegated merge as *Scope* defines it, the routing committed at its branch's head among its conditions, so one whose committed row keeps the merge with another party than Owlery is not left out and the close waits for it. A work item whose branch holds no routing that reads yet is left out; and, among the pull requests open into the branch, the one such a work item stores, matched by its number. A release that does not hold leaves out nothing. The module of *Scope* item 1 gives it from values alone, the committed answer among them, and it is applied once, to the work items and the pull requests a read of the close starts from. | Phase 2, which applies it |
| H3 | **The optional field `releaseHold` of a work item's stored pull request**: the version of the release that holds its merge, as a string. It is written beside `held`, whose text is the sentence of *Scope* item 5, at a read where the hold is the condition that keeps the merge back. It is dropped at each other read that stores the pull request, at the person's merge, and where the value is no string. | Phase 3, and the window |
| H4 | **The line's row `release`**: `why` is `release` and `is` is `cleared`. It takes the place of the row `cleared` where the work item's pull request is open and carries `releaseHold`, so each row before `cleared` still goes first. Its words open with "Cleared" and name the release's version. A window of an older build that does not know the row shows the line in its group with no words of its own. | The person at the inbox, and the reader of the last look a daemon stored |

## What the daemon could do beyond the issue

Each part was searched for in the open issues. None is built here.

- **The release's row counts and names the work items it holds back**, so a person at the dialog sees what waits for the tag. It is part of #1654, which has the close show what waits on the person.
- **A notification once a close that holds merges waits on a person**, for the release's merge or for a settle's pull request a settler wrote. It is part of #1654 too.
- **The number judged again** where a person's own merge changes the content after the number was taken. This is #1735.
- **The hold for a release another machine's daemon closes**, read from the remote. This is #1727.
- **A held work item listed under the release that will carry it**, in place of the one that shipped without it. No open issue read for this frame holds it.

## Rule changes

- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **While a release closes, the daemon makes no merge a person gave it into the release's branch, until the release's tag stands on the remote, a person stops the close by closing its pull request, or no work is left to close the release with.** The tree that was settled, checked and tagged is then the tree that ships. The hold begins at the read of the close that starts the release's settle, before the settler's session starts or the settle's branch is pushed, and at the latest before the release's pull request into the default branch opens or is taken; a release that reads `closing` holds. The release keeps the hold in `releases.json`, so a daemon that starts again holds what it held, and leaves lifted a hold that a person's closing of a pull request lifted. The daemon asks for the hold after the conditions of the work item that it judges without the merge's own reads of GitHub, again in the merge's turn, and once more right before it merges, and a work item that waits for it is not brought up to its base meanwhile. The work item's line names the release, and its view says that the merge waits for the release's tag, where to read what the close waits for, and how a person goes past the hold. The hold ends once the release reads `closed`. It is lifted where the settle's pull request for the branch's tip, or the release's pull request, reads closed without a merge, unless the close needs nothing of that settle and goes on, and it begins again at a read that starts the settle again or finds that pull request open again. It is lifted too where each work item of the release that the hold does not keep back is archived: no close is owed then, so the hold would have no end, and the late work it kept back merges and gives the close its work again. A release whose own pull request waits for the person's merge keeps its hold there, since that merge and the tag still end it. Where the person kept the release's merge and turns Owlery's settle off, a lifted hold begins again while the release's pull request is open. A read, a push or a check that fails, a request for changes, a refused tag and a stopped settler do not end it, because the close tries again or waits for a person, and the work item names the ways past the hold that the person then has. At the end, or once it is lifted, the daemon reads the pull requests that waited at once, and merges them in the order it merges any. While a release holds, its close, its settle and the reading of its number leave out each unmerged work item whose merge the hold keeps back, and that work item's open pull request: the close waits for merged work, and the merge waits for the close, so neither would end without this. A work item whose merge the person kept, in the window or in the routing its branch commits, holds the close as before. A release that holds takes on no issue. The hold keeps back no merge a person makes, by the press of "Merge" or on GitHub, and neither the settle's pull request nor the release's. It covers no branch whose release this daemon does not hold, and where a person settles a release by hand it begins at the release's pull request, since nothing marks such a settle for the daemon.
    check: apps/desktop/test/release-hold.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/watch-merge.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/release-take-on.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **릴리스를 닫는 동안 데몬은 사람이 맡긴 머지를 그 릴리스의 브랜치로 하지 않습니다. 릴리스의 태그가 원격에 서거나, 사람이 닫는 일의 PR을 닫아 그 일을 멈추거나, 릴리스를 닫을 작업이 남지 않을 때까지입니다.** 그래서 settle하고 검사하고 태그를 단 트리가 그대로 나갑니다. 붙잡는 일은 닫는 일의 읽기가 릴리스의 settle을 시작할 때, settler의 세션이 뜨거나 settle의 브랜치를 푸시하기 전에 시작하고, 늦어도 기본 브랜치로 가는 릴리스의 PR을 열거나 가져오기 전에 시작합니다. `closing`으로 읽히는 릴리스는 붙잡습니다. 릴리스는 이를 `releases.json`에 간직하므로, 다시 시작한 데몬도 붙잡던 것을 그대로 붙잡고, 사람이 PR을 닫아 풀린 것은 풀린 채로 둡니다. 데몬은 작업의 조건 가운데 머지를 위해 GitHub을 따로 읽지 않고 판단하는 것을 모두 본 뒤에 이를 묻고, 머지 차례에서 다시, 머지하기 바로 전에 한 번 더 물으며, 그동안 기다리는 작업의 브랜치에는 base를 머지하지 않습니다. 작업의 줄은 그 릴리스의 이름을 대고, 작업 화면은 머지가 릴리스의 태그를 기다린다는 것과, 닫는 일이 무엇을 기다리는지 읽을 자리와, 사람이 이를 넘어서는 방법을 말합니다. 릴리스가 `closed`로 읽히면 끝납니다. 브랜치의 끝 커밋에 대한 settle의 PR이나 릴리스의 PR이 머지 없이 닫힌 것으로 읽히면 풀리지만, 닫는 일이 그 settle에서 더 필요한 것이 없어 그대로 나아가면 풀리지 않습니다. settle을 다시 시작하거나 그 PR이 다시 열린 것을 찾은 읽기에서 다시 시작합니다. 릴리스의 작업 가운데 이 때문에 머지가 미뤄지지 않은 것이 모두 보관되어도 풀립니다. 그때는 릴리스를 닫지 않으므로 붙잡는 일이 끝나지 않기 때문이고, 미뤄졌던 늦은 작업이 머지되면 닫는 일에 다시 작업이 생깁니다. 릴리스의 PR이 사람의 머지를 기다리는 릴리스는 그때도 붙잡습니다. 그 머지와 태그가 붙잡는 일을 끝내기 때문입니다. 사람이 릴리스의 머지를 자신에게 남기고 Owlery의 settle을 끄면, 풀렸던 것은 릴리스의 PR이 열려 있는 동안 다시 시작합니다. 실패한 읽기나 푸시나 검사, 변경 요청, 거절된 태그, 멈춘 settler는 이를 끝내지 않습니다. 닫는 일이 다시 해 보거나 사람을 기다리기 때문이고, 작업은 그때 사람에게 있는 벗어나는 길을 밝힙니다. 끝나거나 풀리면 데몬은 기다리던 PR을 곧바로 읽고, 여느 머지와 같은 순서로 머지합니다. 릴리스가 붙잡는 동안 그 닫는 일과 settle과 번호의 읽기는, 이 때문에 머지가 미뤄진 작업과 그 작업의 열린 PR을 빼고 읽습니다. 닫는 일은 작업의 머지를 기다리고 그 머지는 닫는 일을 기다리므로, 빼지 않으면 어느 쪽도 끝나지 않기 때문입니다. 사람이 창에서나 브랜치에 커밋된 라우팅에서 머지를 자신에게 남긴 작업은 전처럼 닫는 일을 붙잡습니다. 붙잡고 있는 릴리스는 이슈를 새로 맡지 않습니다. 사람이 "Merge"를 누르거나 GitHub에서 하는 머지, settle의 PR, 릴리스의 PR은 붙잡지 않습니다. 이 데몬이 릴리스를 갖고 있지 않은 브랜치에는 미치지 않고, 사람이 손으로 settle한 릴리스에서는 릴리스의 PR부터 시작합니다. 그런 settle을 데몬에 알리는 표시가 없기 때문입니다.
    check: apps/desktop/test/release-hold.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/watch-merge.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/release-take-on.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: only once every work item of the release that is not archived still reads merged and no pull request into its branch is open, as a read just before the merge finds them,
  to: only once every work item of the release that is not archived still reads merged and no pull request into its branch is open, as a read just before the merge finds them and without those the rule that opens "While a release closes" leaves out,
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬은 머지 바로 전에 다시 읽어도 보관하지 않은 릴리스의 작업이 모두 머지된 것으로 읽히고 그 브랜치로 열린 PR이 없으며,
  to: 데몬은 "릴리스를 닫는 동안"으로 시작하는 규칙이 빼는 것을 빼고 머지 바로 전에 다시 읽어도 보관하지 않은 릴리스의 작업이 모두 머지된 것으로 읽히고 그 브랜치로 열린 PR이 없으며,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: whoever holds that merge: every work item of the release that is not archived has merged, no pull request into its branch is open, and its tip holds
  to: whoever holds that merge: every work item of the release that is not archived has merged, no pull request into its branch is open, each without those the rule that opens "While a release closes" leaves out, and its tip holds
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 보관하지 않은 릴리스의 작업이 모두 머지되었고, 그 브랜치로 열린 PR이 없으며, 그 끝 커밋에
  to: "릴리스를 닫는 동안"으로 시작하는 규칙이 빼는 것을 빼고 보관하지 않은 릴리스의 작업이 모두 머지되었고, 그 브랜치로 열린 PR이 없으며, 그 끝 커밋에
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: only once no other pull request is open into the release branch, the pull request is no draft,
  to: only once no other pull request is open into the release branch but those the rule that opens "While a release closes" leaves out, the pull request is no draft,
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 릴리스 브랜치로 열린 다른 PR이 없고, 이 PR이 초안이 아니고,
  to: 릴리스 브랜치로 열린 다른 PR이 "릴리스를 닫는 동안"으로 시작하는 규칙이 빼는 것 말고는 없고, 이 PR이 초안이 아니고,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A press for an issue the milestone does not hold is refused, and says to add the issue to the milestone on GitHub first;
  to: A press for a release that holds merges while it closes is refused too, as one for a release that reads `closing` is, since the issue's work would wait for the tag and ship in a later release than its milestone names, or would hold the close where the person kept its merge. A press for an issue the milestone does not hold is refused, and says to add the issue to the milestone on GitHub first;
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 마일스톤에 없는 이슈를 맡기려는 누름은 거절하고, 먼저 GitHub에서 그 이슈를 마일스톤에 넣으라고 말합니다.
  to: 닫는 동안 머지를 붙잡고 있는 릴리스에 맡기려는 누름도 `closing`으로 읽히는 릴리스처럼 거절합니다. 그 이슈의 작업은 태그를 기다렸다가 마일스톤이 이름 붙인 릴리스보다 나중 릴리스에 실리거나, 사람이 머지를 자신에게 남긴 경우에는 닫는 일을 붙잡기 때문입니다. 마일스톤에 없는 이슈를 맡기려는 누름은 거절하고, 먼저 GitHub에서 그 이슈를 마일스톤에 넣으라고 말합니다.
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: A colleague's request for changes is the one hold a person does not want a merge they delegated earlier to override.
  to: A colleague's request for changes is the one hold a reviewer sets that a person does not want a merge they delegated earlier to override. A work item's pull request waits too while the release its base belongs to closes, until that release's tag stands, and the work item's line names the release ([Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges)).
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 동료의 변경 요청은 사람이 앞서 맡긴 머지가 넘어서지 않기를 바라는 단 하나의 멈춤입니다.
  to: 동료의 변경 요청은 리뷰어가 세우는 것 가운데 사람이 앞서 맡긴 머지가 넘어서지 않기를 바라는 단 하나의 멈춤입니다. 작업의 PR은 그 base가 속한 릴리스를 닫는 동안에도 그 릴리스의 태그가 설 때까지 기다리고, 작업의 줄은 그 릴리스의 이름을 댑니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)).
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: The daemon merges the cleared pull requests whose merge a person gave it into a base one at a time, and holding them through the freeze is issue #1739.
  to: The daemon merges the cleared pull requests whose merge a person gave it into a base one at a time, and it holds them through the freeze of a release it closes ([Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges)). Where a person settles the release by hand, the daemon holds them only from the release's pull request on, so until then the freeze is the orchestrator's to keep.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 데몬은 사람이 머지를 맡긴 합격한 PR을 한 base에 한 번에 하나씩 머지하며, 동결 동안 그 PR들을 붙잡아 두는 일은 이슈 #1739입니다.
  to: 데몬은 사람이 머지를 맡긴 합격한 PR을 한 base에 한 번에 하나씩 머지하며, 자신이 닫는 릴리스의 동결 동안 그 PR들을 붙잡아 둡니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)). 사람이 손으로 settle하는 릴리스에서는 릴리스의 PR이 열린 때부터만 붙잡으므로, 그 전까지 동결은 orchestrator가 지킵니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: it is cleared ("Cleared") where the inspection holds at the head;
  to: it is cleared ("Cleared") where the inspection holds at the head, and names the release its delegated merge waits for while that release closes;
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: head에서 검수가 유지되면 합격입니다("Cleared").
  to: head에서 검수가 유지되면 합격이고("Cleared"), 맡긴 머지가 닫는 중인 릴리스를 기다리면 그 릴리스의 이름을 댑니다.
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The scene holds a cleared work item whose delegated merge waits for a release that closes.** Its line in the view `inbox` stands in the group of the cleared work items and names that release. That group stands below the lines that wait and the ones at work, so the view scrolls the list no further than brings the line into sight, and scrolls it back to its top after the shot. The daemon reads the hold from the closing release the run stores before the app starts, at its own read of the work item's pull request through the stand-in for `gh`, so no release is opened, closed or tagged on GitHub.
    check: apps/desktop/test/screenshots.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면에는 맡긴 머지가 닫는 중인 릴리스를 기다리는 합격한 작업이 있습니다.** `inbox` 화면에서 그 작업의 줄은 합격한 작업의 묶음에 서고 그 릴리스의 이름을 댑니다. 이 묶음은 기다리는 줄과 일하는 중인 줄 아래에 있으므로, 화면은 그 줄이 보이는 데까지만 목록을 내리고, 찍은 뒤에 목록을 맨 위로 되돌립니다. 데몬은 앱이 뜨기 전에 실행이 저장한 닫는 중인 릴리스에서 붙잡는 일을 읽으며, 작업의 PR을 `gh` 대역으로 스스로 읽을 때 그렇게 합니다. 그래서 GitHub에서 릴리스를 열거나 닫거나 태그하는 일은 없습니다.
    check: apps/desktop/test/screenshots.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence that gives the hold through the freeze to issue #1739 | `docs/roadmap.md` *Releases and the tracker*, and `docs/roadmap.ko.md` *릴리스와 트래커* | The sentence of *Rule changes* that states the hold as built |

Framed 2026-12-22 by framer, before the build.
