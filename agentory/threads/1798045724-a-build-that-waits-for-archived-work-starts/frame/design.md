# Design: a build that waits for archived work starts once that work merged

The tree as read at `3703de544`.

Words used below. A chain **waits for** an archived work item where the chain rests because its build is built after an issue, the issue still holds that build at the last read of the wait, and that read found the archived work item under the issue with no merged pull request. Such an archived work item is **waited-for** while the chain rests so. The **rest wait** is the wait the daemon already keeps between two reads of an open pull request whose checks have settled, five minutes by default.

## Scope

1. **The daemon knows which archived work items its resting chains wait for** (M1 to M3). `apps/desktop/src/daemon/daemon-prerequisites.ts` keeps it from each read of the wait, and has the watch take its next turn from it. A run that rests on the wait has the wait read again once it has ended, and so has the restore of the one work item that waited, so what was archived or merged while no turn read the chain is not missed.
2. **The pull request of a waited-for work item is read by a module of its own, `apps/desktop/src/daemon/archived-pull-request.ts`** (M1, M5, M7, M9, M10). It decides which stored pull requests are due, reads them and stores what they became. `apps/desktop/src/daemon/daemon-pull-request.ts` runs it in the watch's turn, beside the look, and holds only its construction and the calls into it.
3. **The look for a pull request takes in a waited-for work item** (M4). `apps/desktop/src/daemon/pull-request-find.ts` decides that, and what the look finds for an archived work item is read and stored by the module of item 2 and not by the watch's own adoption.
4. **The sentence of the wait names the open pull request of an archived work item** (M6), in `apps/desktop/src/daemon/prerequisite-hold.ts`.
5. **The comments that state the old facts are rewritten in place**: the head of `apps/desktop/src/daemon/daemon-prerequisites.ts`, which says that the watch reads the pull request a chain rests on, those on which work items are followed and looked for in `apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/daemon/pull-request-find.ts` and `apps/desktop/src/daemon/daemon-pull-request.ts`, and those on the sentence in `apps/desktop/src/daemon/prerequisite-hold.ts`.
6. **Two cases of `apps/desktop/test/daemon-prerequisites.test.ts` expect the sentence of M6 in place of the one they hold**: the one on a restart after an archive that removed the folder (#1706, A10), and the one on an archived work item whose branch name holds another issue's records (#1706). Each stores the first work item's pull request open when it reads the sentence.

Out, with why:

- **A merge Owlery makes for an archived work item.** Owlery merges none today, and an archive is the person's word that the work item is put away. The person merges on GitHub, or restores the work item.
- **The records and the issue of an archived work item, or of one whose folder is gone.** #1878 and #1877 hold them, in a work item of their own.
- **A daemon that ends while a build waits.** With no window connected and nothing running, the daemon ends after a minute, as it does today for a build that waits for work that is not archived. The merge is then read once a daemon starts again (M2).
- **What a restored work item shows.** The watch follows it again from the restore, as today.

## User scenarios & acceptance *(mandatory)*

In M1 to M10 the work item of issue #7 is archived, and the build of another work item of the same base is built after #7 and rests on it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| M1 a merge after the archive | Given that #7's pull request is stored open, when a person merges it on GitHub and the base holds the merge, then a later read stores the merge and the waiting build starts with no press. The archive may have kept or removed the folder, and #7's branch may be deleted, since the pull request is read by its address | a daemon case with git real and a stand-in for `gh`, which archives with the folder removed and then has the stand-in read the merge |
| M2 a restart between | Given M1, when the daemon ends before the merge and another starts on the same run folder, then the build starts once that daemon read the merge, whether or not a window is connected to it | the same case, or one beside it, with no client after the restart |
| M3 nobody waits | Given an archived work item no resting chain waits for, whatever pull request it stores, then the watch and the look make no call of `gh` for it. The same holds again once the waiting chain starts, is archived or is deleted, and once an issue's other work item lets the build pass | the case "calls gh for no archived work item" of `apps/desktop/test/daemon-pull-request.test.ts`, which stays, and M1's case before the wait begins and after the build started |
| M4 a pull request the store does not hold open | Given a waited-for work item that stores no pull request or a closed one, when git holds its branch as pushed and the repository lists one open pull request of it, then the look stores that one and M1 holds. Where another work item of the repository holds the same branch name, the archived one is not looked for, since the branch may be the other's by now | rows of `apps/desktop/test/pull-request-find.test.ts`, and a daemon case |
| M5 what is not done | Given a waited-for work item, also one whose route gave Owlery the merge, then its read and its look write nothing to GitHub: Owlery does not merge the pull request and does not rewrite its body. They ask for neither its comments nor the output of its failed checks | M1's and M4's cases, by the calls the stand-in noted |
| M6 what the waiting chain says | Given that the work item of #7 the sentence speaks of is archived and stores an open pull request, then the sentence says that #7 was archived and names that pull request by its number as open. Where it stores none open, the sentence reads as it does today. Of several work items of #7, the sentence speaks of the one it speaks of today | `apps/desktop/test/prerequisite-hold.test.ts` |
| M7 a read that fails | Given that `gh` fails or its answer does not read, then the stored pull request stays as it was, the daemon's log says why, the build waits, and the pull request is read again after the rest wait | a row of the module's own test file |
| M8 a merge never seen open | Given a pull request that opened and merged before a chain waited for the work item, or between two looks, then the store does not hold it and the build waits with the sentence of today. For a work item that is not archived the gap is the time between two looks alone | stated: the look lists open pull requests alone, as today |
| M9 what a read stores | Given a read that finds the pull request open, then nothing is stored. Given one that finds it merged or closed, then its state, its head, its checks and its merge commit are stored. A failed check's event stored before stays where the read still lists that run as failed, and goes with its kept text otherwise, and no event is added. A closed one is looked for again by M4 | rows of the module's own test file |
| M10 an act meanwhile | Given a read under way, when the archived work item is restored or deleted, stores another pull request, or is waited for no more, or the daemon closes, then the read stores nothing. The daemon's close waits for the read and ends its call of `gh` | rows of the module's own test file |

## User flow

The work changes no flow a user follows: no press is added, moved or taken away.

## Data & interfaces

The work has no handover: it is one phase, and the shape of what the daemon stores and sends stays as it is.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: PR이 아직 머지되지 않은 작업을 적고, 체인이 멈췄거나 PR이 닫혔거나 보관되었거나 경로가 PR을 열지 않는 작업은 그 가운데 무엇인지와 함께 적고, 그 base에서 데몬이 작업을 갖고 있지 않은 이슈도 적습니다.
  to: PR이 아직 머지되지 않은 작업을 적고, 체인이 멈췄거나 PR이 닫혔거나 보관되었거나 경로가 PR을 열지 않는 작업은 그 가운데 무엇인지와 함께 적고, 그 base에서 데몬이 작업을 갖고 있지 않은 이슈도 적습니다. 보관된 작업에 열린 PR이 저장되어 있으면 문장은 그 PR도 적습니다. 체인이 이렇게 쉬는 동안 데몬은 체인이 기다리는 보관된 작업마다 저장된 열린 PR을 GitHub에서 읽습니다. 검사가 끝난 열린 PR과 같은 간격으로 읽고, 창이 연결되거나 사람이 목록을 다시 읽게 하면 바로 읽습니다. 그래서 그 PR이 머지되어도 구현이 시작됩니다. 그런 작업에 저장된 PR이 없거나 닫힌 PR이 저장되어 있으면, 데몬은 보관되지 않은 작업에 하듯이 그 브랜치의 열린 PR을 찾습니다. 다만 저장소의 다른 작업이 같은 이름의 브랜치를 갖고 있으면 찾지 않습니다. 보관은 그 작업을 치워 둔다는 사람의 뜻이므로, 데몬은 이렇게 읽거나 찾은 PR을 머지하지도 않고 거기에 아무것도 쓰지 않습니다. 쉬는 체인이 기다리지 않는 보관된 작업에는 이렇게 읽거나 찾는 일이 없습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/release-opening.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/role-bundle-frame.test.ts
  to: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/archived-pull-request.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/release-opening.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/role-bundle-frame.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: one whose pull request has not merged; one whose chain stopped, whose pull request was closed, that was archived or whose route opens no pull request, with which of these holds; and an issue the daemon holds no work item for on that base.
  to: one whose pull request has not merged; one whose chain stopped, whose pull request was closed, that was archived or whose route opens no pull request, with which of these holds; and an issue the daemon holds no work item for on that base. Of an archived one that stores an open pull request, the sentence names that pull request too. While a chain rests on this wait, the daemon reads from GitHub the open pull request that each archived work item it waits for stores, as often as an open pull request whose checks have settled, and at once when a window connects or a person has the lists read again, so its merge starts the build too. Where such a work item stores none or a closed one, the daemon looks for an open one of its branch as it does for a work item that is not archived, unless another work item of the repository holds a branch of that name. Neither the read nor the look merges the pull request or writes to it, since an archive is the person's word that the work is put away. An archived work item that no resting chain waits for costs no such read and no such look.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/release-opening.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/role-bundle-frame.test.ts
  to: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/archived-pull-request.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/release-opening.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/role-bundle-frame.test.ts

## Removes

- nothing
  why: the work adds a read and a clause of a sentence. The two expectations of *Scope* item 6 are rewritten in the cases that hold them, and no case goes.

## What the daemon could do beyond the issue

- **Say in the release's row that an issue's work item is archived, and offer its restore.** #1879 holds it.
- **Stay up while a build waits for other work to merge.** The daemon stays up for a chain that rests on a usage limit and not for one that rests on this wait, so with every window closed the merge starts the build only once Owlery is opened again (`frame/grounding.md` F9). It holds for work that is not archived as well, so it is not taken here. No open issue was found to hold it, and the hand-back holds its text.

Framed 2026-12-24 by framer, before the build.
