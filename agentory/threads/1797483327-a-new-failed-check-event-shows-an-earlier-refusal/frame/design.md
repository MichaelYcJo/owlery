# Design: a failed check's new event shows the refusal an earlier event of the same check and head met (#1350)

## Grounding

The tree as read at `59a1f079e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Components and their states*, the row "A failed check's output" | It says what a failed check's row offers and shows, and that the daemon's refusal stands under the row. It does not say which failure the text and the refusal belong to, so the row gains that sentence in both editions (`## Rule changes`). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **After a cleared inspection the daemon pushes the commit it read as the branch's head and opens the pull request through the person's `gh`, and a chain that ends without one opens none.** | It says that a read that no longer lists a check failed at the head, because the check passed, runs again or the head moved, clears the event and removes its text. A later failure of the same check at the same head is therefore another event, and the window holds what it read for one event alone (*Scope* item 1). |
| `docs/architecture.md` *What a session survives* | A window of a newer build attaches to a daemon of an earlier build, and reads a field the daemon does not send as a feature that is off. So the window handles an answer that carries no `since` (S6), and a window of an earlier build meets the new field (S8). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The work changes what the view `pull-request-comments` draws, so the work item carries that view's shots (*Scope* item 6). |
| `docs/testing.md` *The runs of a work item* | The phase runs the files the listing names for its paths, the changed file of the layer `daemon` once slowed, the built-app files once at its end and the typecheck (`frame/plan.md` *Phases*). |

**G1. What produces the symptom stands in the window's code, and it is what the issue asks to change** (read). `apps/desktop/src/renderer/view/facts.ts` places what the window last read of a failed check's output under a failed check's row where the read's work item, check name and head equal those of the row's event. The shape of that read holds nothing else of the event. `apps/desktop/src/renderer/check-output.ts` holds one such read, the text of the last answer or the refusal of the last press, until the answer to a later press replaces it, and keeps a refusal for the work item, the check's name and the head of the pressed row. Two events of one check at one head agree in all three, so a read of the earlier event stands under the later event's row once the daemon keeps the later event's text. The issue cites the file as `apps/desktop/src/renderer/facts.ts`; it stands at `apps/desktop/src/renderer/view/facts.ts`.

**G2. One check can hold two events at one head, one after the other** (read). `apps/desktop/src/daemon/check-failures.ts` keeps a stored event of the same name at the same head across reads, with its `since` and its output. An event that a read no longer lists failed stands no more. A later read that lists the check failed again stores a new event, with that read's time as its `since` and its output `unread`. So the check that runs again and fails again at the same head gives a second event, whose output the daemon reads anew, where a read saw it running again, or passed, between the two failures.

**G3. The screenshot run reproduces the symptom on the built app in every run** (read). `apps/desktop/test/screenshots.ts` lists the view `check-failed` before the view `pull-request-comments`. The leave of `check-failed` (`apps/desktop/test/screenshots-check.ts`) removes the text the daemon kept, presses "Show output", and waits for the refusal under the row of the check `records` at the finished work item's head. Then it makes the check pass. The view `pull-request-comments` (`apps/desktop/test/screenshots-comments.ts`) makes the same check fail again at the same head. The shot `night-watch-dark-pull-request-comments.png` of #72's work item directory, read on 2026-12-17 from #72's branch, shows under the row `records` the sentence "Owlery no longer keeps the text of the failed check "records"." beside "Show output".

**G4. The daemon answers a read of a failed check's output by the check's name alone** (read). The request `readCheckOutput` of `apps/desktop/src/shared/protocol.ts` names the work item and the check's name. `apps/desktop/src/daemon/check-output.ts` answers it from the event of that name that the stored pull request holds when the request arrives, and the answer `checkOutput` names that event's head and not its `since`. So where the check ran again and failed again between a press and its answer, the answer carries a later event's text than the event whose row was pressed.

**G5. `since` tells two events of one check at one head apart, and every event the window receives carries it** (read). `apps/desktop/src/shared/protocol-github.ts` states `since` as the daemon's clock in milliseconds at the first read that listed the event failed at its head. `apps/desktop/src/daemon/daemon-pull-request.ts` gives a new event the read's own time (`readAt`), and reads one pull request one read after the other, each after a call of `gh`. `apps/desktop/src/daemon/check-failures.ts` refuses a stored event without a numeric `since`, so a store an earlier build wrote gives the window none without one.

**G6. A window of an earlier build ignores a field the answer adds** (read). `apps/desktop/src/renderer/check-output.ts` at `59a1f079e` builds the read it holds from the answer's named fields, so a field it does not name changes nothing it holds or draws.

**G7. The window's other readers of failed-check events hold as they stand** (executed: `grep -rn "failedChecks" apps/desktop/src/renderer` at `59a1f079e`, which prints `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/renderer/view/pull-request-comments.ts` and `apps/desktop/src/renderer/view/notifications.ts`). `apps/desktop/src/renderer/view/pull-request-comments.ts` offers the pick of each event at the stored head, and a hand names an event by its check's name at that head (`frame/design.md` H3 of #72), so it reads only the event that stands. `apps/desktop/src/renderer/view/notifications.ts` tells a new failure by comparing the lists the daemon sent with the lists the window held just before them, which held no event of the check while it ran again (G2). The window's held read is the one reader that outlives every list until the next press, so it is the one place that meets an earlier event (*Scope*, out item 2).

**G8. Where no read sees the check running again, the daemon keeps the earlier event** (read). `apps/desktop/src/daemon/daemon-pull-request.ts` waits `PR_REST_POLL_MS` of `apps/desktop/src/daemon/github.ts`, five minutes, before the next read of a pull request whose checks do not run. A check that runs again and fails again inside that wait is read failed at both reads, so G2 keeps the earlier event, its `since` and its text. No probe ran. This is the daemon's identity of an event, not the window's key, and it stands outside the issue (*Scope*, out item 1).

**G9. The files the work changes, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `59a1f079e`). The guide is 800 lines and the limit 1,000, which `apps/desktop/test/file-sizes.test.ts` holds. `apps/desktop/src/renderer/check-output.ts` stands at 63, `apps/desktop/src/renderer/view/facts.ts` at 502, `apps/desktop/src/renderer/column.ts` at 477, `apps/desktop/src/daemon/check-output.ts` at 267, `apps/desktop/src/shared/protocol.ts` at 370, `apps/desktop/test/view-check-output.test.ts` at 118, `apps/desktop/test/check-output.test.ts` at 211, `apps/desktop/test/daemon-pull-request.test.ts` at 665 and `apps/desktop/test/screenshots-comments.ts` at 67. The work adds a field and a few lines to each, far under the guide.

**G10. The policy root has no index** (executed: `ls docs` at `59a1f079e`). `docs/README.md` does not stand, so the `file:` of each operation of `## Rule changes` is the document that states the rule, with its `.ko.md` edition, as #1374's frame wrote its operations (read on 2026-12-17 from its branch).

**G11. The diff changes what the built app is built from and what the window draws** (read). `Check inputs` in `agentory/config.json` selects `apps/desktop/src/` for `test:app`, and `apps/desktop/src/renderer/`, `apps/desktop/src/shared/` and `apps/desktop/test/screenshots-comments.ts` for `screenshots`.

**G12. Where the work's statements of the key stand** (executed: `git grep -n -E "its check's name at its head|the check's name and the head|name and the head it failed at|the head the event failed at|at the event of the head|the head the daemon answered at|head it failed at|whose row was pressed" 59a1f079e -- apps/desktop docs`). It prints the comments of `apps/desktop/src/renderer/check-output.ts` on the request a press waits on, on the press and on the refusal; the description of the held read and of the row's output in `apps/desktop/src/renderer/view/facts.ts`; the comment of the answer `checkOutput` in `apps/desktop/src/shared/protocol.ts`; and two case names of `apps/desktop/test/view-check-output.test.ts`. *Scope* item 4 names them. It also prints `apps/desktop/src/daemon/comment-batch.ts`, whose line of a handed check names the head the check failed at, and the hand's comment in `apps/desktop/src/shared/protocol.ts`, which names a failed-check event by its check's name at the stored head. Both hold as they stand, since a hand reads only the event that stands (G7). It prints `docs/architecture.md` and `docs/iadd.md` for a batch's record of a handed check, which holds as it stands for the same reason, and `apps/desktop/test/memory.ts`, whose words match and which names no failed check.

## Scope

In:

1. **The window holds what it read of a failed check's output for one event: the work item, the check's name, the head and `since`.** It places the text and a refusal under the row of that event alone (S1 to S5), in `apps/desktop/src/renderer/check-output.ts` and `apps/desktop/src/renderer/view/facts.ts`, with the press of "Show output" in `apps/desktop/src/renderer/column.ts`, which names the pressed row's event. A refusal is held for the event whose row was pressed, and a text for the event the answer names (H1).
2. **The daemon's answer names the event it answered** (H1): `apps/desktop/src/daemon/check-output.ts` sends the event's `since` in `checkOutput`, and the member of `apps/desktop/src/shared/protocol.ts` carries it (S7).
3. **An answer that carries no `since`, from a daemon of an earlier build, is held for the event whose row was pressed** (S6).
4. **The comments and case names that state the key**, which G12 lists in `apps/desktop/src/renderer/check-output.ts`, `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/shared/protocol.ts` and `apps/desktop/test/view-check-output.test.ts`, say the event's `since` beside its name and head. The description of `since` in `apps/desktop/src/shared/protocol-github.ts` states H2. `frame/plan.md` leaves each further place by a row.
5. **The cases**: S1 to S6 in `apps/desktop/test/view-check-output.test.ts`, and S7 in `apps/desktop/test/check-output.test.ts` and in the answer that `apps/desktop/test/daemon-pull-request.test.ts` receives. Done when's case is S1's.
6. **The screenshot run holds S9**: the view `pull-request-comments` of `apps/desktop/test/screenshots-comments.ts` waits, before its shot, for the row of `records` to offer "Show output" with no sentence under it. The work item carries that view's shots, in Night watch's dark and light appearances, under `screenshots/` of its directory.
7. **The operations of `## Rule changes`** on `docs/design.md` and its `.ko.md` edition.

Out:

1. **A check that runs again and fails again between two reads of the daemon** (G8): the daemon keeps the earlier event, so no key of the window can tell them apart. It is the daemon's identity of an event, and its draft stands in the follow-ups (*What the daemon could do beyond the issue*).
2. **The notification of a new failure and the pick for the hand** (G7): each reads the lists the daemon sends, which already part the two events.
3. **Whether a reopened pull request keeps its failed-check events and their `since`**: #1346 decides it. The window's key holds under either answer (`frame/plan.md` *Overlap with the release*).
4. **The request `readCheckOutput`** keeps naming the check by its name alone (`frame/plan.md` *Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A refusal of an earlier event | Given the window holds the daemon's refusal of a press on the row of an event of check `c` at head `h` with `since` `s1`. When the pull request holds an event of `c` at `h` with a later `since` `s2`, whose text the daemon keeps, then the row of `c` ends with "Show output" and holds no sentence and no text under it. This is the issue's Done when. | a case of `apps/desktop/test/view-check-output.test.ts`; S9 on the built app |
| S2. A text of an earlier event | Given the window holds the text of the event of `c` at `h` with `since` `s1`. When the pull request holds the event of `c` at `h` with `since` `s2`, whose text the daemon keeps, then the row of `c` shows no text under it. | a case of `apps/desktop/test/view-check-output.test.ts` |
| S3. A read of the row's own event | Given the window holds a text or a refusal read of the event of `c` at `h` with `since` `s1`. When the pull request holds that same event, kept, then the text, with its note where the daemon cut its start, or the refusal stands under the row, as today. A read of another work item, another check or another head stands under no row, as today. | the cases of `apps/desktop/test/view-check-output.test.ts` |
| S4. An answer of a later event than the pressed one | Given a press on the row of the event of `c` at `h` with `since` `s1`. When the daemon answers with the text of the event of `c` at `h` with `since` `s2`, then the window holds that text for the event with `since` `s2`: it stands under the row of that event, and under no row of the event with `since` `s1`. | a case of `apps/desktop/test/view-check-output.test.ts` |
| S5. A refusal is held for the pressed row | Given a press on the row of the event of `c` at `h` with `since` `s1`. When the daemon refuses it, then the window holds the refusal for that event: work item, `c`, `h` and `s1`. | a case of `apps/desktop/test/view-check-output.test.ts` |
| S6. A daemon of an earlier build | Given a press on the row of the event of `c` at `h` with `since` `s1`. When the daemon answers with a `checkOutput` that carries no `since`, then the window holds the text for the event whose row was pressed: work item, `c`, `h` and `s1`. | a case of `apps/desktop/test/view-check-output.test.ts` |
| S7. The daemon names the event it answers | When a client asks for the output of check `c`, then the daemon's `checkOutput` carries the `since` of the event of `c` that the stored pull request holds, beside its head and its text (H1). A refusal is as today. | the cases of `apps/desktop/test/check-output.test.ts` and `apps/desktop/test/daemon-pull-request.test.ts` |
| S8. A window of an earlier build | Given a window of an earlier build attached to a daemon of this build. When the daemon answers with `since`, then the window holds and draws what it holds today: the field is unread (G6). | read, as G6 states |
| S9. The screenshot run | In the run's view `pull-request-comments`, after the view `check-failed` left the refusal of a press on `records` held, the row of `records` ends with "Show output" and holds no sentence under it, and the view's shots show it so. | `pnpm --filter @owlery/desktop run screenshots`, whose view waits for that state and fails at the base |

## User flow

The work changes no flow a user follows: the row, its press and what the press shows stay as they are, and only the read of an earlier failure no longer stands under a later failure's row.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The daemon's answer to `readCheckOutput` is `{ type: "checkOutput"; requestId: number; workItemId: number; name: string; head: string; since: number; text: string; cut: boolean }`, a member of the server messages of `apps/desktop/src/shared/protocol.ts`. `since` is the `since` of the stored event whose `name`, `head` and text the answer carries, as the stored pull request holds it at the answer. A daemon of this build sends it in every `checkOutput`. A daemon of an earlier build sends none, which the window reads as S6 states. | the window of this build and of each later build (*Scope* item 1); a window of an earlier build leaves it unread (S8) |
| H2 | Two failed-check events of one check's name at one head, of one work item's pull request, hold different `since` values: an event that a read no longer lists failed stands no more, and the later event takes a later read's time (G2, G5). The window tells two events apart by the work item, the check's name, the head and `since`, and by nothing else. | the window's key (*Scope* item 1); every later change to how the daemon gives an event its `since`, #1346 among them |

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: A refusal of the daemon stands under the row in the daemon's words.
  to: A refusal of the daemon stands under the row in the daemon's words. The text stands under the row of the failure it was read of, and a refusal under the row of the failure whose press it refused. Where Owlery reads the check running again, or passed, between two failures at the same head, the later failure is another one, and nothing read of the earlier failure stands under its row; a check that runs again and fails again between two of Owlery's reads stays the earlier failure, with what was read of it.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 데몬의 거절은 데몬의 문장 그대로 행 아래에 섭니다.
  to: 데몬의 거절은 데몬의 문장 그대로 행 아래에 섭니다. 글은 그 글을 읽은 실패의 행 아래에, 거절은 그 거절을 받은 누름의 실패의 행 아래에 섭니다. 두 실패 사이에 Owlery가 검사가 다시 도는 것이나 통과한 것을 읽었으면 같은 head의 뒤 실패는 다른 실패이고, 앞의 실패에서 읽은 것은 그 행 아래에 서지 않습니다. Owlery가 두 번 읽는 사이에 검사가 다시 돌아 다시 실패하면 그 실패는 앞의 실패로 남고, 앞에서 읽은 것도 함께 남습니다.

## Removes

- nothing
  why: The work adds the event's `since` to the window's held read and to the daemon's answer, and takes nothing out of the tree. Each case of `apps/desktop/test/view-check-output.test.ts`, `apps/desktop/test/check-output.test.ts` and `apps/desktop/test/daemon-pull-request.test.ts` that holds the read or the answer today keeps what it asserts, with `since` added where it names the event.

## What the daemon could do beyond the issue

The daemon sees every failed-check event of every work item and every read a window asks of it, so it knows more of an event than its name and head.

- **Inside the scope, cheap: the daemon names the event it answered** (H1, *Scope* item 2). The window then holds a text for the failure it is the text of, even where the check ran again between a press and its answer (S4).
- **Beyond the scope: a check that runs again between two reads.** While a pull request's checks do not run, the daemon reads it every five minutes (G8). A check a person runs again that fails again inside that wait reads as the same event, so the daemon keeps the earlier run's text and the window shows it as the new failure's. The daemon could tell the runs apart by what GitHub gives of each run, such as the check run's own address, and start a new event where it changed. Its draft stands in the follow-ups.

Framed 2026-12-17 by framer, before the build.
