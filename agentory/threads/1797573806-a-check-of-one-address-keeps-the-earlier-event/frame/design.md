# Design: #1475, a check whose address stays the same from one run to the next keeps the earlier run's event when it runs again between two reads

## Grounding

The tree as read at `d0c815568`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | A failed check is an event holding the check's name, its address, the head and when the daemon first read it failed, and a read that lists the check failed at the same head at another address ends the event and removes its text. The batch's record names each handed check by its name, its head and its address, and the chain gives the pass the failure's text. *Scope* items 1, 2 and 4 hold the event of a later run at the same address to that rule, and `## Rule changes` writes the run's start into it. |
| `docs/design.md` *Components and their states*, the row "A failed check's output" | The row says that a check whose address stays the same from one run to the next, and that runs again and fails again between two of Owlery's reads, stays the earlier failure. This work changes that sentence (`## Rule changes`). |
| `docs/testing.md` *The runs of a work item* | The commands of the phase's *Verified by* cell: the listing of the files that read a change, the slowed run of a changed file of the layer `daemon`, the built-app batch where `apps/desktop/src/` changed, and the typecheck. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | The size bound each file the phase grows is held to (G11). |

**G1. What `gh` gives of a status context's start** (executed, on 2026-12-18). `gh pr view <N> --repo <R> --json statusCheckRollup,headRefOid`, `<R>` being a public repository of another owner whose pull requests carry commit statuses and `<N>` an open pull request of it, gave each `StatusContext` entry the keys `__typename`, `context`, `startedAt`, `state` and `targetUrl`, and no `completedAt` and no id. `gh api "repos/<R>/commits/<head>/statuses?per_page=100"` listed every post of each context at that head. A context posted three times there, `pending` at 01:37:29Z twice and `failure` at 03:00:46Z, stood in the rollup as `FAILURE` with `startedAt` 03:00:46Z. Every other context of that head gave the same match: the rollup's `startedAt` is the `created_at` of the context's newest post. So the start `gh` gives a status context is when its newest status was posted, and a service that posts the status again gives it a start of its own. This answers the issue's first *Done when* item.

**G2. Checks whose address stays the same stand on GitHub** (executed, the reads of G1, and of a second open pull request of `<R>`). At both heads two contexts linked the same page at every post: one a search page of the pull request, one a fixed page of an agreement service. The contexts of the same heads that run jobs gave each run an address of its own. Whether a repository Owlery follows on a person's machine holds such a check is no fact of the tree, and the frame does not stand on it (*Alternatives considered*, the row that closes the issue).

**G3. What `gh` gives of a check run's start, and which run a read of an output reads** (executed, on 2026-12-18, against pull request #1422 of this repository, whose one workflow `probe-1350` failed at both attempts at one head on 2026-12-17). `gh pr view 1422 --json statusCheckRollup` gives each `CheckRun` entry `startedAt` and `completedAt`, and the entry of `probe-1350` is the second attempt's, started 06:39:42Z; the first attempt started 06:37:32Z (#1441's `frame/design.md` G1). `gh api "repos/<this repository>/commits/<head>/check-runs?check_name=probe-1350&per_page=100"`, `<this repository>` being its owner and name and `<head>` the pull request's head, lists one check run, the second attempt's, and the same call with `&filter=all` lists both. The read of a combined status in G1's reads lists one status for each context, the newest. So the read of a failure's text by the check's name, which `apps/desktop/src/daemon/check-output.ts` makes with neither `filter` nor any other choice of run, reads the newest run of the name, whatever address the runs share. The phase does not change that read.

**G4. What produces the symptom** (read). `apps/desktop/src/daemon/check-failures.ts` holds two failed-check events to be one where the check's name, the head and the address are equal. Its judgment of a read keeps a stored event that the read lists failed at its address, with its `since`, its `output` and its `taken`. A later run at the same head whose address is the earlier run's therefore takes the earlier run's event. The producer stands in the repository and is what the issue asks to change.

**G5. What the read's list and the store keep of a check** (read). `apps/desktop/src/daemon/pull-request-checks.ts` reads the rollup's `startedAt` of a check run only to choose the newest run of a check, and gives each check of the read's list its name, its state and its address alone. The store's copy and reader of a pull request in `apps/desktop/src/daemon/github.ts` copy and test each check's name, state and address, and each event's fields through the event's copy and reader in `apps/desktop/src/daemon/check-failures.ts`. A field none of them names is dropped at the store.

**G6. What a daemon of an earlier build makes of a store this build wrote** (read: the readers of G5 at `d0c815568`, which release 0.10.2 ships). Each reader accepts a check or an event by the fields it names, with any other field beside them, and each copy keeps the fields it names alone. So an earlier build reads every event and check this build stored, and its next store drops the start. A store an earlier build wrote holds no start in any event.

**G7. How a hand's pass finds the failure it hands** (read). The batch record's line of a handed check names the check's name, its head and its address, and its reader ends the line at the address (`apps/desktop/src/daemon/comment-batch.ts`). The pass looks up what the daemon holds of the failure from the record's name, head and address (`apps/desktop/src/daemon/check-output.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/chain/comments-prompt.ts`, `apps/desktop/src/daemon/comment-stages.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`). The prompt knows its batch's number. The stored event a batch handed holds that batch's number as its `taken`, marked once the batch's commit stands and before the chain starts the pass (`apps/desktop/src/daemon/daemon-line-comments.ts`), and a read keeps the mark while the event stands (`apps/desktop/src/daemon/check-failures.ts`). A new event begins with no mark.

**G8. How the window tells and notifies a later event** (read). `apps/desktop/src/renderer/view/notifications.ts` raises a notification for each failed-check event whose name, head and `since` the lists before did not hold, and `apps/desktop/src/renderer/view/facts.ts` tells the event a press of "Show output" asked for by its `since` (#1441 and #1350). Every new event takes the read's time as its `since`, so the window notifies and shows a later run's event with no change of its own.

**G9. Each place that matches a failed-check event** (executed: `grep -rn "sameEvent\|eventKey\|outputFileName\|handedFailure(" apps/desktop/src` at `d0c815568`). `apps/desktop/src/daemon/check-failures.ts` matches by one comparison when it judges a read, when it keeps a read's events beside the pull request stored while `gh` was asked, when it stores what a read of an output gave, and when it marks a hand. `apps/desktop/src/daemon/daemon-pull-request.ts` uses it to check that an output's event still stands unread before a read, and keys the time of the last read of an output, the outputs owed and the reads under way by a name built from the same fields. `apps/desktop/src/daemon/check-output.ts` uses it for what a hand's pass holds of the failure (G7), and names the file of an event's text by the event's name and head. The lines the search prints in `apps/desktop/src/renderer/view/pull-request-comments.ts` are a unit of the same name for comment events, which this work does not reach.

**G10. One event of a name stands at a head, and its text goes when it ends** (read: `apps/desktop/src/daemon/check-failures.ts`, `apps/desktop/src/daemon/check-output.ts`). A read makes one event of a name. The run folder's file of an event's text is named by the name and the head, and the daemon removes each file whose event does not stand with its output `kept`, so the earlier run's text goes at the store that replaces its event with one whose output is `unread` (#1441's *Scope* item 4). The phase keeps that.

**G11. The size bound** (executed: `wc -l` at `d0c815568`). `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1000 under `apps/desktop/src` and `apps/desktop/test`. `apps/desktop/src/daemon/daemon-pull-request.ts` holds 870 lines and `apps/desktop/src/daemon/daemon-chain-run.ts` 924, both past 800, so the proofer judges each the phase grows as `CLAUDE.md` *Review* asks. `apps/desktop/src/daemon/github.ts` holds 790, `apps/desktop/src/daemon/check-failures.ts` 156, `apps/desktop/src/daemon/check-output.ts` 267, `apps/desktop/src/daemon/pull-request-checks.ts` 173 and `apps/desktop/src/shared/protocol-github.ts` 172. `apps/desktop/test/daemon-pull-request.test.ts` holds 860, `apps/desktop/test/check-failures.test.ts` 177, `apps/desktop/test/check-output.test.ts` 219 and `apps/desktop/test/pull-request-checks.test.ts` 194.

**G12. The policy root holds no index** (executed: `ls docs` at `d0c815568`). `docs/` holds no `README.md`. Each document of `## Rule changes` has a `.ko.md` edition beside it, so each operation carries one on that edition.

## Scope

In:

1. **The read keeps each check's start.** `apps/desktop/src/daemon/pull-request-checks.ts` gives each check of the read's list the entry's start as H1 states it, for a check run and a status context alike. The store's copy and reader of a pull request in `apps/desktop/src/daemon/github.ts`, and the event's copy and reader in `apps/desktop/src/daemon/check-failures.ts`, keep and accept the field (G5).
2. **A later run at the same address is a new event.** `apps/desktop/src/daemon/check-failures.ts` judges an event by H1, and each place G9 lists in `apps/desktop/src/daemon/check-failures.ts` and `apps/desktop/src/daemon/daemon-pull-request.ts` matches by H1 (S1, S2, S3, S7). The earlier run's text goes as G10 states.
3. **An event an earlier build stored takes the start of its run** at this build's first read that lists it, and keeps its `since`, its output and its hand (S4, S5).
4. **A hand's pass reads the event its batch marked** (H2). `apps/desktop/src/daemon/check-output.ts`, with the lookup G7 names in `apps/desktop/src/daemon/daemon-pull-request.ts` and the pass's prompt, finds the failure by the batch's mark (S6).
5. **The types say it.** The comments on `PullRequestCheck` and `FailedCheck` in `apps/desktop/src/shared/protocol-github.ts` state the field and when an event is one (H1).
6. **The documents say it.** The phase writes the operations of `## Rule changes` into `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md` and `docs/architecture.ko.md`.

Out:

1. **Closing the issue with the reason that no followed repository holds such a check.** Such checks stand on GitHub (G2), and no read of the tree tells which repositories a person follows.
2. **Which run of a check counts where a read lists several** stays as #918 decided (`apps/desktop/src/daemon/pull-request-checks.ts`). S7 states which event stands where such a read lists two runs of one name.
3. **Two runs that GitHub gives the same address and the same start**, as two posts of one status within one second, stay one event. GitHub gives a read no other field that differs between them (G1, G3).
4. **The read of a failure's text** stays as it is: it reads the newest run of the check's name (G3).
5. **The window** changes nothing: it notifies and shows a later event by its `since` (G8).
6. **The batch record's line of a handed check** keeps its grammar (H2).
7. **How often the watch reads a pull request** stays as it is (*Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A status posted failed again at the same address between two reads | Given an event of the status `probe` at head H, at address A, with start t1, its output `kept` and its text in the run folder, when a read at H lists `probe` failed at A with start t2, then the pull request holds one event of `probe`: its address A, its start t2, its `since` the read's time, its output `unread`, and no hand. The run folder holds no text of the earlier event, and the read owes the new event's output. Once that output is read, a `readCheckOutput` answers the later post's description with the later `since`. | a case of `apps/desktop/test/check-failures.test.ts`, and a case of `apps/desktop/test/daemon-pull-request.test.ts` with the stand-in for `gh`; on the real path, the orchestrator's run of *Phases* row 1 |
| S2 A check run of another service run again at the same address | As S1, for a `CheckRun` entry whose `detailsUrl` is the same at both runs and whose `startedAt` differs. A read of the rollup gives the start of a `CheckRun` entry and of a `StatusContext` entry, and none for an entry that gives no `startedAt` as text. | a case of `apps/desktop/test/check-failures.test.ts`, and a case of `apps/desktop/test/pull-request-checks.test.ts` |
| S3 The same run read again | Given the stored event of S1, when a read at H lists `probe` failed at A with start t1, after a restart of the daemon too, then the event keeps its `since`, its output, its text and its hand, and no output is read again. | the cases of `apps/desktop/test/check-failures.test.ts` and `apps/desktop/test/daemon-pull-request.test.ts` that hold this now, with the start held equal |
| S4 An event an earlier build stored | Given an event an earlier build stored, which holds no start, when this build's first read lists the check failed at the event's address with start t1, then the event keeps its `since`, its output and its hand, takes t1, and no output is read again where its output is `kept` or `none`. A later read at the same address with start t2 then makes a new event. | a case of `apps/desktop/test/check-failures.test.ts`, and the restart case of S3 with a store that holds no start |
| S5 A read whose call of `gh` spans an output's store on an event with no start | Given a stored event with no start, when a read lists its run with start t1 while a read of its output stores `kept` and a hand marks it, then the event the read stores holds t1, the output `kept` and the hand. | a case of `apps/desktop/test/check-failures.test.ts` |
| S6 A hand of the earlier run | Given batch 2 that handed `probe` at H, when a later run's event at the same address has replaced the event batch 2 marked, then the pass's prompt of batch 2 says that the run the batch handed no longer stands at that head, since the check passed or ran again, that a later run may have failed again, and where to read the check. The pass of a later batch that handed the later run carries the later run's text once it is read. | a case of `apps/desktop/test/check-output.test.ts`, and the prompt's case of `apps/desktop/test/chain-prompts.test.ts` |
| S7 Two failed listings of one name at one address in one read | Given a read that lists `probe` failed twice at address A, with starts t1 and t2, when it is judged, then one event of `probe` stands. It is the stored event, with its `since`, where either listing holds the stored event's address and start, and the first listed, as a new event, where neither does. | a case of `apps/desktop/test/check-failures.test.ts` |
| S8 The window says the later failure | Given the window holds the earlier event of `probe` at H, when the lists bring the event of S1, then the window raises one notification that names `probe`, and "Show output" shows the later post's text once it is read. | the case of `apps/desktop/test/view-notifications.test.ts` that holds a new event by its `since`; on the real path, the orchestrator's run of *Phases* row 1 |
| S9 A daemon of an earlier build on this build's store | Given a store this build wrote, when a daemon of an earlier build reads it, then it reads every pull request and event, with their `since`, output and hand, and drops the start at its next store, which S4 then meets. | read: G6. No case runs a daemon of an earlier build. |

## User flow

The work changes no flow a user follows. The person presses "Show output" and hands a check as before, and the row and the notification now stand for the later run of a check whose address stays the same.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `PullRequestCheck` and `FailedCheck` each take an optional field `startedAt`: the text `gh pr view --json statusCheckRollup` prints as the entry's `startedAt`, as printed, the zero date of a run that has not begun among them, and absent where the entry gives none as text. For a status context it is when its newest status was posted (G1). A failed-check event is one while its `name`, its `head` and its `link` are equal across reads and its `startedAt` is equal as text, where an event or a listing that holds no `startedAt` is equal to any. A stored event that holds no `startedAt` and that a read's listing matches takes the listing's `startedAt`. A read that lists the check failed at the same head where no listing matches the stored event ends the event, whose text goes, and stores a new one with the listing's `link` and `startedAt`, the read's `readAt` as `since`, `output` `unread` and no `taken`. The other fields of both types stay as they are. | a daemon of an earlier or a later build that reads the same store (G6, S4, S9); the window, which receives the field and reads none of it (G8) |
| H2 | What a pass holds of a check its batch handed is the stored event of the record's check name at the record's head whose `taken` is the batch's number, and `gone` where the pull request holds none. The batch record's line of a handed check keeps the grammar `apps/desktop/src/daemon/comment-batch.ts` writes and reads now: the name, the head and the address, and no start. | the pass's prompt; a daemon of an earlier or a later build that reads a batch record another build wrote |

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: Owlery tells two runs apart by the address GitHub gives each, so a check whose address stays the same from one run to the next, and that runs again and fails again between two of Owlery's reads, stays the earlier failure, with what was read of it.
  to: Owlery tells two runs apart by the address GitHub gives each and by the start GitHub gives each, so the later run of a check whose address stays the same from one run to the next is another failure too. For a commit status the start is when the service posted it, so a status posted failed again at the same head is another failure, whether or not the service ran anything between the two posts.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: Owlery는 GitHub가 실행마다 주는 주소로 두 실행을 가립니다. 그래서 실행이 바뀌어도 주소가 같은 검사가 Owlery가 두 번 읽는 사이에 다시 돌아 다시 실패하면, 그 실패는 앞의 실패로 남고 앞에서 읽은 것도 함께 남습니다.
  to: Owlery는 GitHub가 실행마다 주는 주소와 시작 시각으로 두 실행을 가립니다. 그래서 실행이 바뀌어도 주소가 같은 검사도 뒤의 실행은 다른 실패입니다. 커밋 상태의 시작 시각은 서비스가 그 상태를 올린 때이므로, 같은 head에서 실패로 다시 올라온 상태는 두 번 올리는 사이에 서비스가 무엇을 돌렸든 돌리지 않았든 다른 실패입니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the check's name, its address, the head and when the daemon first read it failed, in fields that name no CI vendor.
  to: the check's name, its address, the start GitHub gives its run, which for a commit status is when the service posted it, the head and when the daemon first read it failed, in fields that name no CI vendor.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A read that lists the check failed at the same head at another address and not at its own, as a run of the check started again on GitHub gives, clears the event and removes its text the same way, and the later run is a new event, whether or not a read between the two saw it run.
  to: A read that lists the check failed at the same head at another address or with another start, and not at its own address with its own start, as a run of the check started again on GitHub gives, clears the event and removes its text the same way, and the later run is a new event, whether or not a read between the two saw it run. An event an earlier build stored holds no start, and takes the start of the run that the first read lists at its address.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The batch's record names each check, the head it failed at and its address, and holds none of the failure's text, which the daemon's chain gives the crafter's pass in its prompt.
  to: The batch's record names each check, the head it failed at and its address, and holds none of the failure's text, which the daemon's chain gives the crafter's pass in its prompt from the event the batch marked handed. Where that event no longer stands, as after the check passed or ran again, the prompt says so.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 사건은 검사의 이름, 주소, head, 데몬이 처음 실패로 읽은 때를 담고, 어느 필드도 CI 업체의 이름을 쓰지 않습니다.
  to: 사건은 검사의 이름, 주소, GitHub가 그 실행에 주는 시작 시각, head, 데몬이 처음 실패로 읽은 때를 담고, 어느 필드도 CI 업체의 이름을 쓰지 않습니다. 커밋 상태의 시작 시각은 서비스가 그 상태를 올린 때입니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 읽기가 같은 head에서 그 검사를 제 주소로는 실패라고 보이지 않고 다른 주소로 실패라고 보이면, GitHub에서 검사를 다시 돌린 실행이 그렇듯, 사건은 같은 식으로 사라지고 그 글도 지워지며, 뒤의 실행은 그 사이의 읽기가 그 실행이 도는 것을 보았든 보지 않았든 새 사건입니다.
  to: 읽기가 같은 head에서 그 검사를 제 주소와 제 시작 시각으로는 실패라고 보이지 않고 다른 주소나 다른 시작 시각으로 실패라고 보이면, GitHub에서 검사를 다시 돌린 실행이 그렇듯, 사건은 같은 식으로 사라지고 그 글도 지워지며, 뒤의 실행은 그 사이의 읽기가 그 실행이 도는 것을 보았든 보지 않았든 새 사건입니다. 이전 빌드가 저장한 사건은 시작 시각이 없고, 그 주소에서 처음 읽힌 실행의 시작 시각을 받습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 묶음의 기록은 검사마다 그 이름과 실패한 head와 주소를 말하고 실패의 글은 담지 않으며, 그 글은 데몬의 체인이 crafter의 패스에 프롬프트로 줍니다.
  to: 묶음의 기록은 검사마다 그 이름과 실패한 head와 주소를 말하고 실패의 글은 담지 않으며, 그 글은 데몬의 체인이 그 묶음이 넘겼다고 표시한 사건에서 crafter의 패스에 프롬프트로 줍니다. 그 사건이 더는 서 있지 않으면, 검사가 통과했거나 다시 돈 뒤처럼, 프롬프트가 그렇다고 말합니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The assertion that a hand's pass finds the event at the address the batch record names, and gives the later run's text to a hand at the later run's address from an event no batch marked. | `apps/desktop/test/check-output.test.ts#says the check is gone where a later run of it at the same head, at another address, replaced the event the batch handed (#1441 S5), and gives the later run's text for a hand of the later run` | The pass finds the event by its batch's mark (H2). The case of S6 holds that a hand of the earlier run reads as gone once a later run replaced it, at another address and at the same one, and that the later batch's pass carries the later run's text from the event that batch marked. |

## What the daemon could do beyond the issue

- **Beyond the scope: the notification says that a check failed again.** The daemon now knows when a later run replaces an event of the same check at the same head. The window's notification could then read that the check failed again, which a person who ran it again is waiting to learn, where it now reads as any failure. It changes the window's text, which the issue does not ask for. The framer handed the orchestrator a draft of an issue for it.
- **Beyond the scope: a check that fails at every run against one that passes when run again.** The daemon sees each run of each check at one head, the runs this work tells apart among them. #1484 already holds this.
- **Beyond the scope: the start of the failed run in the row.** The daemon now keeps GitHub's start of each failed run, so the row of a failed check could say when the run began, beside the time Owlery first read it failed. It changes a view, which the issue does not ask for.

Framed 2026-12-18 by framer, before the build.
