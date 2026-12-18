# Design: #1441, a check run again and failed again between two reads keeps the earlier run's event and text

## Grounding

The tree as read at `90c6132ee`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | A check whose newest run at the head failed is an event holding the check's name, its address, the head and when the daemon first read it failed, and a read that no longer lists the check failed clears the event and removes its text. *Scope* items 1 and 4 hold the event of a later run to that rule, and `## Rule changes` writes the later run into it. |
| `docs/design.md` *Components and their states*, the row "A failed check's output" | The row now says that a check that runs again and fails again between two of Owlery's reads stays the earlier failure. This work changes that sentence (`## Rule changes`). |
| `docs/testing.md` *The runs of a work item* | The commands of the phase's *Verified by* cell: the listing of the files that read a change, the slowed run of a changed `daemon` file, the built-app batch where `apps/desktop/src/` changed, and the typecheck. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | The size bound a file the phase grows is held to (G11). |

**G1. What GitHub gives of each run of a check at a watch read** (executed, on 2026-12-18, against pull request #1422 of this repository, the probe #1350 used: its one workflow `probe-1350` failed at both attempts at one head on 2026-12-17). `gh pr view 1422 --json statusCheckRollup,headRefOid` lists one entry of the check `probe-1350`. That entry carries `__typename`, `completedAt`, `conclusion`, `detailsUrl`, `name`, `startedAt`, `status` and `workflowName`, and no id of the check run. `gh api repos/<this repository>/actions/runs/49993546644/attempts/1/jobs` and `.../attempts/2/jobs`, `<this repository>` being its owner and name, give two jobs with ids of their own, each `failure`, started at 06:37:32Z and 06:39:42Z. `gh api "repos/<this repository>/commits/<the pull request's head>/check-runs?check_name=probe-1350&filter=all"` lists both as two check runs. The rollup's entry is the second attempt's: its `detailsUrl` ends in the second job's id, and its `startedAt` is that job's start. So a run again of a check at the same head gives a check run with its own address and its own start, the rollup lists the newest run alone, and the address is what the watch's read already keeps of each check (G3). This answers the issue's first *Done when* item.

**G2. What produces the symptom** (read). `apps/desktop/src/daemon/check-failures.ts` holds two failed-check events to be one where the check's name and the head are equal. Its judgment of a read keeps a stored event of the same name at the same head with its `since`, its `output` and its `taken`, and gives it the read's address in place of its own. So a later run that fails at the same head, with an address of its own (G1), takes the earlier run's event, and the address is the one field that changes. The producer stands in the repository and is what the issue asks to change.

**G3. The address a read gives a failed check, and what the store holds of it** (read). `apps/desktop/src/daemon/pull-request-checks.ts` gives each check of the read's list the rollup's `detailsUrl` for a check run and `targetUrl` for a status context as its `link`, or null where GitHub gives none and for an entry it cannot read. The store's reader of an event in `apps/desktop/src/daemon/check-failures.ts` refuses an event whose `link` is neither null nor a text, so every stored event holds one.

**G4. Each place that matches a failed-check event** (executed: `grep -rn "sameEvent\|outputFileName" apps/desktop/src` at `90c6132ee`). `apps/desktop/src/daemon/check-failures.ts` matches by name and head through one comparison: when it judges a read, when it keeps a read's events beside the pull request stored while `gh` was asked, when it stores what a read of an output gave, and when it marks a hand. `apps/desktop/src/daemon/check-output.ts` uses the same comparison for what a hand's pass holds of the failure. `apps/desktop/src/daemon/daemon-pull-request.ts` checks with it that an output's event still stands unread before a read. That file also keys the time of the last read of an output, the outputs owed and the reads under way by the name of the text's file. That name is a hash of the event's name and head (`apps/desktop/src/daemon/check-output.ts`).

**G5. One event of a check's name stands at a head at once** (read: `apps/desktop/src/daemon/check-failures.ts`). A read makes one event of a name, from the first check of that name it lists failed. The run folder's file of an event's text, named by the name and head, therefore holds the text of the one event of that name that stands.

**G6. A kept text is read only for an event whose output is `kept`** (read: `apps/desktop/src/daemon/check-output.ts`). The answer to a client's `readCheckOutput` refuses an event that is `unread` or `none`, and what a hand's pass holds answers `unread` or `none` for one. A new event begins `unread` (G2).

**G7. How the window tells two events of one check at one head apart** (read). `apps/desktop/src/renderer/view/facts.ts` and `apps/desktop/src/renderer/check-output.ts` tell the event a press of "Show output" asked for by its `since` (#1350). `apps/desktop/src/renderer/view/notifications.ts` raises a notification for each failed-check event the lists hold that the lists before did not, and holds two events to be one where their name and head are equal, so it raises none for a later event of the same check at the same head.

**G8. A hand to the crafter names the run it handed** (read). The batch record names each handed check's name, the head it failed at and its address (`apps/desktop/src/daemon/comment-batch.ts`). The pass's prompt reads what the daemon holds of that failure from the record's check at the pass's start (`apps/desktop/src/daemon/comment-stages.ts`, `apps/desktop/src/daemon/chain/comments-prompt.ts`). Its sentence for a failure the pull request no longer holds already reads "as after it passed or ran again".

**G9. A read can list two failed checks of one name** (read: `apps/desktop/src/daemon/pull-request-checks.ts`). Where the events of a head's workflow runs could not be read, every run of a check stays in the list. GitHub then lists an earlier run and a later run of one check side by side.

**G10. An event an earlier build stored holds the address of the last read that kept it** (read: G2). An earlier build gave a kept event each read's address. So an event that already took a later run's failure under an earlier build holds the later run's address with the earlier run's `since` and text.

**G11. The size bound** (executed: `wc -l` at `90c6132ee`). `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1000 under `apps/desktop/src` and `apps/desktop/test`. `apps/desktop/src/daemon/daemon-pull-request.ts` holds 830 lines, `apps/desktop/src/daemon/check-failures.ts` 144, `apps/desktop/src/daemon/check-output.ts` 267, `apps/desktop/src/renderer/view/notifications.ts` 220, `apps/desktop/test/daemon-pull-request.test.ts` 738 and `apps/desktop/test/check-failures.test.ts` 142. `apps/desktop/src/daemon/daemon-pull-request.ts` already stands past 800, so the proofer judges it as `CLAUDE.md` *Review* asks where the phase grows it.

**G12. How often the symptom can happen** (executed, G1's reads). The second attempt of `probe-1350`, a job that waits 90 s and fails, began at 06:39:42Z and ended at 06:41:16Z. A read of a pull request whose checks do not run comes five minutes after the last (`apps/desktop/src/daemon/github.ts`). A job that runs again in under five minutes can therefore start and fail between two reads. That is a measurement of one job on one day. How long other repositories' checks take is unmeasured, and it bounds how often a person meets this.

## Scope

In:

1. **A later run of a check is a new event.** A failed-check event stands while the check's name, its head and its address stay the same across reads (H1). `apps/desktop/src/daemon/check-failures.ts` judges this, as it judges the events now. A read that lists the check failed at the same head at another address and not at its own ends the stored event and starts a new one (S1). Where a read lists two failed checks of one name (G9), the stored event stands where either of them is its address, and where neither is, the first listed is the new event (S7).
2. **Every place that matches an event matches it by H1.** These are the places G4 lists in `apps/desktop/src/daemon/check-failures.ts` and `apps/desktop/src/daemon/check-output.ts`, and the check in `apps/desktop/src/daemon/daemon-pull-request.ts` before a read of an output. Then a read of an earlier run's output that ends after a later run's event is stored keeps nothing (S3). A read whose call of `gh` spans the store of the earlier run's output leaves the later run's event unread and open (S4). A hand of an earlier run reads as gone once a later run's event replaces it (S5).
3. **A later run's output is read at once.** `apps/desktop/src/daemon/daemon-pull-request.ts` holds the time of an output's last read, the outputs owed and the reads under way for each run, and not for each name and head. So the read that stores a later run's event owes its output, whatever read of the earlier run's output began or still runs (S3).
4. **The earlier run's text goes when its event ends.** The store that replaces an event with a later run's removes the text kept of the earlier one from the run folder (S1). The file keeps its name (H2).
5. **The window notifies a later run's failure.** `apps/desktop/src/renderer/view/notifications.ts` tells a failed-check event from one the lists held before by its name, its head and its `since` (S6).
6. **The type's account of an event says H1.** The comment on `FailedCheck` in `apps/desktop/src/shared/protocol-github.ts` states when an event is one.
7. **The documents say it.** The phase writes the operations of `## Rule changes` into `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md` and `docs/architecture.ko.md`.

Out:

1. **A check whose address stays the same from one run to the next.** Such a check, as an outside service that links one page for each commit, still stays the earlier event when it runs again and fails again between two reads. GitHub's Actions and Owlery's own check give each run an address of its own (G1). Telling the other kind apart needs the rollup's `startedAt` in the read's list and in the stored event (*Alternatives considered*). Its draft stands in *What the daemon could do beyond the issue*.
2. **Which run of a check counts where a read lists several** stays as #918 decided (G9).
3. **An event an earlier build stored** after it took a later run's failure keeps the earlier run's `since` and text (G10). No read can tell that it held two runs.
4. **A hand names a check by its name** (`apps/desktop/src/shared/protocol-github.ts`, `FailedCheckRef`). So a hand pressed after a later run replaced the row's event hands the later run, which the row shows by then (G7). The client's message stays as it is.
5. **How often the watch reads a pull request** stays as it is (*Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A check ran again and failed again between two reads | Given an event of the check `build` at head H, stored at time t1 with its output `kept` and its text in the run folder, when a read at H lists `build` failed at another address, then the pull request holds one event of `build`: its address is the read's, its `since` the read's time, its output `unread`, and it holds no hand. The run folder holds no text of the earlier event. The read owes the new event's output. Once that output is read, a `readCheckOutput` answers the later run's text with the later `since`. | a case of `apps/desktop/test/check-failures.test.ts`, and a case of `apps/desktop/test/daemon-pull-request.test.ts` with the stand-in for `gh`; on the real path, the orchestrator's run of *Phases* row 1 |
| S2 The same run read again | Given the stored event of S1, when a read at H lists `build` failed at the same address, after a restart of the daemon too, then the event keeps its `since`, its output, its text and its hand, and no output is read again. | the cases of `apps/desktop/test/check-failures.test.ts` and `apps/desktop/test/daemon-pull-request.test.ts` that hold this now, with the address held equal |
| S3 An earlier run's read ends after the later run's event | Given a read of the earlier run's output under way, when a read stores the later run's event and then the earlier read ends, then the later event stays `unread` with no text kept from the earlier read. The read of the later run's output starts at the read that stored its event, without waiting for the earlier read to end or for the rest wait. | a case of `apps/desktop/test/daemon-pull-request.test.ts` |
| S4 A read whose call of `gh` spans an output's store | Given a read of the pull request under way while a read of the earlier run's output stores `kept` and a hand marks it, when that read ends listing the later run, then the event it stores is the later run's, `unread` and open. | a case of `apps/desktop/test/check-failures.test.ts` |
| S5 A hand of the earlier run | Given a batch that handed `build` at H at the earlier run's address, when a later run's event has replaced it at the pass's start, then the pass's prompt says that the check no longer reads failed at that head, as after it passed or ran again, and names the earlier run's address. A hand of the later run carries the later run's text once it is read. | a case of `apps/desktop/test/check-output.test.ts` |
| S6 The window notifies the later failure | Given the window holds the earlier event of `build` at H, when the lists bring the later event, then the window raises one notification that names `build`. A list that keeps the earlier event raises none. | a case of `apps/desktop/test/view-notifications.test.ts` |
| S7 Two failed checks of one name in one read | Given a read that lists `build` failed twice at two addresses, when it is judged, then one event of `build` stands. It is the stored event, with its `since`, where either listing is the stored event's address, and the first listed, as a new event, where neither is. | a case of `apps/desktop/test/check-failures.test.ts` |
| S8 No address | Given a stored event whose address is null, when a read at H lists the check failed with no address, then the event stands as it was. A read that gives it an address, or one that takes its address away, starts a new event. | a case of `apps/desktop/test/check-failures.test.ts` |
| S9 An event an earlier build stored | Given an event an earlier build stored, holding the last read's address, when this build's first read lists the check failed at that address, then the event stands as it was and no output is read again. | the restart case of S2 |

## User flow

The work changes no flow a user follows. The person presses "Show output" and hands a check as before, and the row and the notification now stand for the later run.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A failed-check event is one while its `name`, its `head` and its `link` are equal across reads. `link` is compared as text, and null equals only null. `link` is the address the read's list gives the check (G3). A read that lists the check failed at the same head with another `link` ends the stored event, whose text goes, and stores a new one with the read's `readAt` as `since`, `output` `unread` and no `taken`. The stored shape of `FailedCheck` does not change. | the window, which tells events apart by `since` (G7, *Scope* item 5); a daemon of an earlier or a later build that reads the same store; the pass of a hand, through the batch record's address (G8) |
| H2 | The file of an event's text in the run folder keeps its name, the hash of the event's name and head (`apps/desktop/src/daemon/check-output.ts`). | a daemon of an earlier or a later build started on the same run folder, which finds the text of each event it stored as `kept` |

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: Where Owlery reads the check running again, or passed, between two failures at the same head, the later failure is another one, and nothing read of the earlier failure stands under its row; a check that runs again and fails again between two of Owlery's reads stays the earlier failure, with what was read of it.
  to: A later run of the check that fails at the same head is another failure, whether or not Owlery read it running or passed between the two, and nothing read of the earlier failure stands under its row. Owlery tells two runs apart by the address GitHub gives each, so a check whose address stays the same from one run to the next, and that runs again and fails again between two of Owlery's reads, stays the earlier failure, with what was read of it.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 두 실패 사이에 Owlery가 검사가 다시 도는 것이나 통과한 것을 읽었으면 같은 head의 뒤 실패는 다른 실패이고, 앞의 실패에서 읽은 것은 그 행 아래에 서지 않습니다. Owlery가 두 번 읽는 사이에 검사가 다시 돌아 다시 실패하면 그 실패는 앞의 실패로 남고, 앞에서 읽은 것도 함께 남습니다.
  to: 같은 head에서 검사가 다시 돌아 실패하면, 그 사이에 Owlery가 검사가 도는 것이나 통과한 것을 읽었든 읽지 않았든 뒤 실패는 다른 실패이고, 앞의 실패에서 읽은 것은 그 행 아래에 서지 않습니다. Owlery는 GitHub가 실행마다 주는 주소로 두 실행을 가립니다. 그래서 실행이 바뀌어도 주소가 같은 검사가 Owlery가 두 번 읽는 사이에 다시 돌아 다시 실패하면, 그 실패는 앞의 실패로 남고 앞에서 읽은 것도 함께 남습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A read that no longer lists the check failed at the head, because it passed, runs again or the head moved, clears the event and removes its text.
  to: A read that no longer lists the check failed at the head, because it passed, runs again or the head moved, clears the event and removes its text. A read that lists the check failed at the same head at another address and not at its own, as a run of the check started again on GitHub gives, clears the event and removes its text the same way, and the later run is a new event, whether or not a read between the two saw it run.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 검사가 통과했거나 다시 돌거나 head가 움직여서 읽기가 더는 head에서 그 검사를 실패로 보이지 않으면, 사건은 사라지고 그 글도 지워집니다.
  to: 그 검사가 통과했거나 다시 돌거나 head가 움직여서 읽기가 더는 head에서 그 검사를 실패로 보이지 않으면, 사건은 사라지고 그 글도 지워집니다. 읽기가 같은 head에서 그 검사를 제 주소로는 실패라고 보이지 않고 다른 주소로 실패라고 보이면, GitHub에서 검사를 다시 돌린 실행이 그렇듯, 사건은 같은 식으로 사라지고 그 글도 지워지며, 뒤의 실행은 그 사이의 읽기가 그 실행이 도는 것을 보았든 보지 않았든 새 사건입니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The assertion that a stored event of the same name at the same head takes the read's address while it keeps its `since` and its output. The case reads a stored address `https://github.com/owner/project/runs/old` against a read's other address. | `apps/desktop/test/check-failures.test.ts#keeps a stored event of the same name at the same head with its since and its output, takes the read's address, and owes it no read where its output was read (P2, P4)` | The case keeps holding that an event keeps its `since` and its output, and owes no read, where its address is the same (S2). The case of S1 holds that another address ends the event. |

## What the daemon could do beyond the issue

- **Inside the scope, cheap: the window notifies a later run's failure** (*Scope* item 5). The daemon already makes the later run a new event. The window's notification then says the check failed again, which a person who ran it again is waiting to learn.
- **Beyond the scope: a check whose address stays the same from one run to the next** (*Scope*, out item 1). The daemon could also compare each run's start, which the rollup gives (G1). Then it would tell the runs of an outside service apart too. No repository Owlery follows is known to hold such a check (unverified; the orchestrator answers it from the repositories it follows).
- **Beyond the scope: a check that fails again after a run again, against one that then passes.** The daemon sees every run of every check across work items, so it could tell a check that fails at every run from one that passes on a later run at the same head. It could then name a check that flips at one head as unsteady, in the work item's view and across the repository.

Framed 2026-12-18 by framer, before the build.
