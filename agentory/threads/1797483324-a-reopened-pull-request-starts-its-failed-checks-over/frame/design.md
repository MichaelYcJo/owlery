# Design: a reopened pull request starts its failed checks over (#1346)

## Grounding

The tree as read at `59a1f079e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **After a cleared inspection the daemon pushes the commit** | It says that a failed check is an event stored with when the daemon first read it failed, that "the daemon reads once what GitHub gives of the failure", that "the window raises one notification for each event", and that a read which no longer lists the check failed at the head, because it passed, runs again or the head moved, clears the event and removes its text. The decision of `frame/plan.md` *Alternatives considered* rows A1 and A2 stands on these sentences: an event that starts over is read a second time and, through the pull request stage and the open press, told a second time (G3). |
| `scripts/file-sizes.mjs` with `CLAUDE.md` *Review*, the rule opening **Each proofer's spawn prompt names `node scripts/file-sizes-notice.mjs --grew <base>`** | A file under `apps/desktop/src` stands around 800 lines (the guide) and passes 1000 (the limit) only where the script's exceptions name it. G7 gives the measure of the files this work grows. *Scope* item 1 keeps the judgment of the carry out of the file past the guide, and the proofer judges that file as the rule states. |

- **G1, the three places that store a newly read pull request (read).** `apps/desktop/src/daemon/daemon-pull-request.ts` holds two of them: the chain's pull request stage, and the look's adoption of a pull request found open for a work item that stores none or a closed one. `apps/desktop/src/daemon/daemon-open-pull-request.ts` holds the third, the person's open press. The stage and the press store what `gh pr view` gave, with the comment events of the stored pull request where both have one address (`apps/desktop/src/daemon/comment-events.ts`, the carry of the comment events), and with no `failedChecks`. The adoption judges the failed checks of its read against no stored event, under the comment "A pull request found is another than any the work item stored, so every check failed at its head is a new event", and carries the comment events of the same address. So in each of the three the stored failed-check events are dropped, and the issue's *What produces it* holds as stated.
- **G2, what produces the symptom (read).** It is the three places of G1, which carry the comment events of the stored pull request and nothing else of it. They stand in the repository and are what the issue asks to change, so the frame changes them, and no row of `frame/plan.md` rejects a fix of the symptom alone.
- **G3, what a person meets where the events start over (read).** An event is "one event while its `name` and its `head` are the same across reads", and its `since`, its `output` and its `taken` are the daemon's own (`apps/desktop/src/shared/protocol-github.ts`, the comment of the failed-check event). Where they start over:
  - Through the stage and the press, the store holds no event, and the lists the window is then sent hold none: the stage's store is followed by the chain's set, which sends every client the lists (`apps/desktop/src/daemon/daemon-chain-start.ts`), and the press sends them itself. The next watch read finds the same check failed at the same head and makes it a new event, and the window raises "Check failed:" for it again, since it raises one for each event its earlier lists did not hold (`apps/desktop/src/renderer/view/notifications.ts`, the failures' part of the pull requests' notifications).
  - Through all three, the event's `output` reads `unread` again. The check's row in the work item's view then says that the text was not read and offers no "Show output" (`apps/desktop/src/renderer/view/facts.ts`, the failed check's row), and the daemon reads the failure from GitHub a second time.
  - Through all three, a `taken` is lost. A check the person handed to the crafter in a batch can then be handed again in another batch, where the hand refuses it while `taken` holds (`apps/desktop/src/daemon/check-failures.ts`, the pick of the checks a hand names).
- **G4, the fields a carry owes (read).** Taking the stored pull request's format in `apps/desktop/src/shared/protocol-github.ts` apart field by field: `number`, `url`, `state`, `head`, `checks`, `list`, `listCount`, `base`, `draft`, `mergeState` and `mergeCommit` come from GitHub's answer; `pushed`, `readAt` and `failure` are set by each store; `held` stands only where the read that stores gives it again. Only `failedChecks` and `comments` hold state the daemon keeps across reads, their `since`, `output` and `taken`. So the carry owes these two and no other field, and the comment events are carried already.
- **G5, a closed pull request is not read (read).** The watch follows a work item only while its stored pull request is open (`apps/desktop/src/daemon/pull-request-watch.ts`), and a work item that stores a closed one is looked for (`apps/desktop/src/daemon/pull-request-find.ts`). A stored closed pull request keeps the events of the last read that found it, so the events a reopen finds again are those that stood at the close.
- **G6, a reopen can start checks again (read).** `.github/workflows/owlery-inspection.yml` runs on the pull request's `reopened` event, and `.github/workflows/check.yml` names no event types. A check a reopen starts again is listed pending at the same head, and the events judged from that read do not hold it (`check-failures.ts`, the judgment of the events after a read). So an event that is carried and then judged against the read keeps no failure that GitHub runs again. Whether GitHub's default event types for `check.yml` hold `reopened` is `unverified`, and nothing in the plan stands on it.
- **G7, sizes (executed, `wc -l` at `59a1f079e`).** `apps/desktop/src/daemon/daemon-pull-request.ts` 806 lines, past the guide of 800 and under the limit of 1000. `check-failures.ts` 135, `comment-events.ts` 166, `daemon-open-pull-request.ts` 190. `apps/desktop/test/daemon-pull-request.test.ts` 665, `daemon-open-pull-request.test.ts` 428, `check-failures.test.ts` 130.
- **G8, the places that state the carry (executed).** `git grep -n -e "commentsCarried" -e "is another than any the work item stored" -e "whose texts it removes" -e "one of a pull request a stage or a press replaced" -e "a pull request a later store replaced" -e "with the comment events of the one it stored" 59a1f079e -- apps docs` printed lines in `apps/desktop/src/daemon/daemon-pull-request.ts`, `daemon-open-pull-request.ts`, `comment-events.ts`, `check-output.ts`, `comment-texts.ts` and `apps/desktop/test/comment-events.test.ts`, and none under `docs/`. *Scope* item 3 names each source file; `comment-texts.ts` keeps the texts of comment events, whose carry does not change, and holds as it stands; the test lines hold the comment carry, which does not change.
- **G9, the comment carry's cases (read).** `apps/desktop/test/daemon-pull-request.test.ts` holds the look's, `apps/desktop/test/daemon-open-pull-request.test.ts` the press's, and `apps/desktop/test/chain-pull-request.test.ts` the stage's, each marked with #71's row C11 or H1. The failed-check carry is held at the same three places.

## Scope

In:

1. **Which failed-check events a store of a newly read pull request keeps of the one stored.** The judgment stands in `apps/desktop/src/daemon/check-failures.ts`, whose subject is which failed-check events stand. Where the stored pull request and the read have one address, the stored events are judged against the read as a watch read judges them: an event stands for each check the read lists failed at the read's head; one the store held of the same name at the same head keeps its `since`, its `output` and its `taken`; any other is new. Where the addresses differ, or nothing is stored, every failed check is a new event, as at `59a1f079e`. Rows R1 to R9.
2. **One store path for the three places of G1.** The stage, the look's adoption and the open press store a newly read pull request through one path of the pull request subject in `apps/desktop/src/daemon/daemon-pull-request.ts`, whose subject keeps each store of a pull request. The path carries the comment events as they are carried now, judges the failed-check events by item 1, stores, then removes the text of each event that does not stand and notes each output owed, as the adoption does now. The pull request it carries from is the one the store holds at the write, after `gh` answered. Rows R1 to R11. `frame/plan.md` *Alternatives considered* A4 and A5.
3. **The comments say what the code does** (the issue's second *Done when* item). The adoption's description of what it stores and its comment that a pull request found is another than any stored, the comments of the stage and the press that name the comment events alone as carried, the comment of the comment events' carry in `comment-events.ts`, the header of `check-failures.ts`, and the comment of the kept texts' removal in `check-output.ts` each say what the code does after items 1 and 2. Row R13.
4. **Cases** for rows R1 to R12, each shown red as contract rule 15 states.

Out:

- **What the window shows of an event.** `notifications.ts` and `facts.ts` read the events as they stand; this work changes what the daemon stores and nothing the window does. The key under which the window keeps a refused read of a text is #1350's.
- **The merge press's write** (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`). It stores a pull request it read before `gh` answered, which is #1342's.
- **The watch's own read.** It keeps the events across reads already (`check-failures.ts`, the events a read stores beside the pull request stored meanwhile).
- **Telling the person that a reopen started the checks again.** A new sentence on the line, which *What the daemon could do beyond the issue* drafts as a follow-up.

## What the daemon could do beyond the issue

- **inside the scope, cheap:** the same drop happens where the stage or the press ties a head to the open pull request the work item already stores, at a head GitHub already holds, as one the person pushed: the stored pull request is open, its `pushed` is not the branch's head, and the push moves nothing. *Scope* item 2 carries the events there too, since the path keys the carry on the address and not on the stored state, and costs nothing more.
- **beyond the scope:** after a reopen, the daemon reads the checks go pending at the same head where a workflow runs on the `reopened` event (G6), and the events of those checks clear. The line could say that the checks run again since the reopen, so the person does not read the cleared failures as passed. Drafted as a follow-up.
- **beyond the scope:** the daemon holds the failed-check events of every work item on the machine. A check that fails with the same text at the heads of several work items' pull requests could be named on each line as failing outside the work, before the person hands it to a crafter. Drafted as a follow-up.

## User scenarios & acceptance *(mandatory)*

In each row, the work item stores a pull request at the address U with an event of the check `build` failed at the head H, whose `since` is S and whose `output` is `kept` with its text in the run folder, unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| R1. Reopened, found by the look | Given the stored pull request is `closed`, when the person reopens it on GitHub and the look finds it open at U with `build` failed at H, then the stored event has `since` S and `output` `kept`, `readCheckOutput` answers with the text kept before, the daemon makes no call of `gh` for that failure, and the lists the window is sent hold the event at each store, so no second "Check failed: build" is raised. | a case of the look with the stand-in `gh` |
| R2. Reopened, tied by the stage | As R1, where the chain's pull request stage ties H to the pull request at U. | a case of the stage with the stand-in `gh` |
| R3. Reopened, tied by the press | As R1, where the person's open press ties H to the pull request at U. | a case of the press with the stand-in `gh` |
| R4. A handed event | Given the stored event's `taken` is the batch N, when any of the three places stores the pull request at U with `build` failed at H, then the event's `taken` is N, and a hand that names `build` is refused with the sentence that says it was handed in batch N already. | a case with the stand-in `gh` |
| R5. The check runs again | Given the read of R1, R2 or R3 lists `build` pending or passed at H, then no event of `build` stands, and its text is removed from the run folder. | a case with the stand-in `gh` |
| R6. The head moved | Given the stage or the press pushes a head H2 other than H, then the event at H stands no more and its text is removed; a check the read lists failed at H2 is a new event with the read's time as its `since` and its output `unread`, which the daemon reads once. | a case with the stand-in `gh` |
| R7. Another pull request | Given the place finds or opens a pull request at an address other than U, then no event of the stored one is carried, and each check failed at its head is a new event, as at `59a1f079e`. | the cases that hold it at `59a1f079e` for the comment events, with failed checks added |
| R8. Nothing to carry | Given the work item stores no pull request, or one a daemon of an earlier build wrote with no `failedChecks`, then each failed check is a new event, as at `59a1f079e`. | the case of the look's found pull request that holds it at `59a1f079e` |
| R9. An unread event carried | Given the stored event's `output` is `unread`, because its read failed before the close, then it stays `unread` and is owed a read once, under the wait between tries as a watch read owes it. | a case with the stand-in `gh` |
| R10. A write while `gh` was asked | Given a read of the event's output, or a hand of it, stored while the place waited on `gh`, then the place's store carries the event as the store holds it at the write, with that output or that hand. | a case with a stand-in `gh` that answers only after the other write stored |
| R11. Interrupted | Given the daemon closed while the place waited on `gh`, then nothing is stored, as at `59a1f079e`. | the cases that hold it at `59a1f079e` |
| R12. Older builds | The store's format and the messages to the window are unchanged, so a daemon of an earlier build reads a store this work wrote as it reads its own, and a window of an earlier build reads the lists as before. | read at review |
| R13. The comments | The comments *Scope* item 3 names say what the code does after items 1 and 2. | read at review |

## User flow

The work changes no flow a user follows: the person reopens a pull request on GitHub as before, and the work item's view and notifications show the events they showed before the close.

## Data & interfaces

The work has no handover: it changes no format, field, message or store, and it has one phase. The events keep the format of the failed-check event in `apps/desktop/src/shared/protocol-github.ts` as at `59a1f079e`.

## Rule changes

- nothing
  why: `docs/architecture.md` *Code runs the order, the orchestrator judges* already says that the daemon reads a failure once and that the window raises one notification for each event; this work brings the three stores to those sentences.

## Removes

- nothing
  why: the work rewrites comments in place and adds a judgment and a store path; it takes no unit, case or document out of the tree.

Framed 2026-12-17 by framer, before the build.
