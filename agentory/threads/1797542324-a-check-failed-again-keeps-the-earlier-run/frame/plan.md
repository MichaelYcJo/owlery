# Implementation Plan: #1441, a check run again and failed again between two reads keeps the earlier run's event and text

## Technical context

The tree as read at `90c6132ee`.

- `apps/desktop/src/daemon/check-failures.ts`: the judgment of a read's failed-check events and every comparison of two events (`frame/design.md` G2, G4, G5).
- `apps/desktop/src/daemon/check-output.ts`: the run folder's texts and what a hand's pass holds (G4, G6, H2).
- `apps/desktop/src/daemon/daemon-pull-request.ts`: the store of a read, the outputs owed and the reads of outputs (G4, G11).
- `apps/desktop/src/daemon/pull-request-checks.ts`: the address of each check of a read (G3, G9). The phase does not change it.
- `apps/desktop/src/daemon/comment-stages.ts` and `apps/desktop/src/daemon/chain/comments-prompt.ts`: what a hand's pass reads of the failure, by the batch record's check (G8).
- `apps/desktop/src/renderer/view/notifications.ts`: the window's notification of a new failed-check event (G7).
- `apps/desktop/src/shared/protocol-github.ts`: the comment on `FailedCheck`.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Hold two events to be one where their name, head and address are equal (H1) | A check whose address stays the same from one run to the next still keeps the earlier event (`frame/design.md` *Scope*, out item 1). A check whose address changed within one run would start a spurious new event, with a second notification and a second read of its output. | chosen: the rollup gives each run of a check at one head an address of its own for GitHub's Actions and for Owlery's own check (G1). Every stored event already holds the address (G3). The store's shape, the protocol and the run folder stay as they are, and an event an earlier build stored stays one at the first read (S9). |
| Hold two events to be one where their name, head and the rollup's `startedAt` are equal, or the address and `startedAt` both | The read's check list and the stored event take a new field, which every store an earlier build wrote lacks, so the first read after an update needs a rule for an event with no start. How `gh` gives a status context's start was not read. What it adds over H1 is a check whose address stays the same, which no followed repository is known to hold. | rejected |
| Read the pull request more often while its checks rest, so a read sees the check run again | Leaves what produces the symptom (G2) as it is: a run that starts and fails inside any wait still takes the earlier event, and a job of 94 s fits a wait of five minutes (G12). Each read is a call of `gh`, and the watch reads every followed pull request, so a shorter wait spends GitHub's rate on every one of them. | rejected |
| List each failed check's check runs on GitHub at every read, to find a later run by its id | One call of `gh` more for each failed check at each read, for a fact the read's own rollup already gives as the address (G1). | rejected |
| Name the run folder's file of an event's text by its name, head and address | An event an earlier build stored as `kept` holds its text under the file named by name and head. This build would look for another name, answer "Owlery no longer keeps the text", and remove the old file at the next store. Every failure standing at the update would lose its text. | rejected |
| Keep the file's name, the hash of name and head (H2), and remove the earlier run's text at the store that replaces its event | None found. One event of a name stands at a head at once (G5), so one file holds one standing event's text. Readers read a text only for an event whose output is `kept`, and a new event begins `unread` (G6), so no reader meets the earlier text before it goes. | chosen: it keeps H2 for daemons of other builds, and the removal keeps `docs/architecture.md` *Code runs the order, the orchestrator judges*: an event that stands no more has its text removed. |
| A hand of the earlier run reads as gone at the pass once a later run replaced it (S5) | The pass carries no text of a failure. Its prompt names the earlier run's address, where the crafter reads the earlier run. | chosen: the person handed that run, and the batch record names its address (G8). The prompt's sentence for a gone failure already names a check that ran again. |
| Give the pass of a hand of the earlier run the later run's text | The crafter fixes a failure the person did not hand, under a prompt that calls it the handed one. | rejected |
| The window tells a new failed-check event by its name, its head and its `since` (S6) | None found. Every new event of the daemon takes the time of the read that made it, so a later run's `since` differs from the earlier's. | chosen: `since` is what the window already tells two events of one check at one head apart by (G7). |
| The window tells a new event by its name, its head and its address | The window would hold a second rule for one event beside `since`, which its pressed row and its held answer read. | rejected |
| How the daemon's memory names a run in the time of an output's last read, the outputs owed and the reads under way, and where in the store of a read the earlier text is removed | | left to the build: they live in the daemon's memory and in one store of a read. No other program, person or later phase reads them, and S1 and S3 hold what they must give. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A check that ran again and failed again at the same head between two reads of the daemon becomes a new failure: its own time, its own text read anew, its own notification, and nothing of the earlier failure under its row or in a hand's pass. `frame/design.md` *Scope* items 1 to 7. Delivers H1 and H2. Writes the operations of `## Rule changes` on `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md` and `docs/architecture.ko.md`. Model: Sonnet. | In `apps/desktop`, `node scripts/test-in-electron.mjs` with the test files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, run from the repository's top, `test/check-failures.test.ts`, `test/check-output.test.ts`, `test/daemon-pull-request.test.ts` and `test/view-notifications.test.ts` among them, under the launcher's slots. `test/daemon-pull-request.test.ts` once more under `OWLERY_TEST_SLOW=1`, and each other changed file of the layers `process`, `daemon`, `pty` and `app` the same way. `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, since the phase changes `apps/desktop/src/`. `pnpm run typecheck`. `pnpm --filter @owlery/desktop run screenshots`, the command `screenshots` of `Heavy commands`, since the diff holds paths the `screenshots` entry of `Check inputs` selects; the work changes no view, so it commits no shot. The issue's first *Done when* item is answered by `frame/design.md` G1, a read of `gh`'s answer the framer ran. Its second item's run on the real path, with no stand-in, is the orchestrator's, since it needs a pull request on GitHub and a run again of its check there, which the crafter cannot make (contract rule 6). With the branch's app running and following a pull request into the release branch whose one workflow fails at once and prints its attempt number, the orchestrator waits until the row of that check offers "Show output" and shows the first attempt's text. It then runs the failed job again at the same head with `gh run rerun --job <id>`, and presses nothing in the window until the job has failed again. At the daemon's next read, the orchestrator sees one notification that names the check, and "Show output" shows the second attempt's text. | 7b83588c3 |

## Overlap with the release

Read on 2026-12-18: `git branch -r` lists no branch of a sibling on `origin`, so no sibling's frame stands, and each row reads the sibling's issue.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1463 | `apps/desktop/src/daemon/daemon-pull-request.ts`, where #1463's issue names the watch's rewrite of a body and the look's store of an adopted pull request, and this work changes the store of a read's failed-check events and the reads of outputs. Both may write into `docs/architecture.md` *Code runs the order, the orchestrator judges* and its `.ko.md` edition. | #1463 | The milestone orders track 1 with #1441 last. The two change other parts of the file and other sentences of the section, so the later item's merge of the release branch keeps both. That merge falls in this work's rounds, which it spends anyway. |
| #1435 | `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/shared/protocol-github.ts`, where #1435's issue stores a failed rewrite of a body with the pull request, and this work changes the comment on `FailedCheck`. Both may write into `docs/architecture.md` *Code runs the order, the orchestrator judges*. | #1435 | As for #1463: other parts of the same files and section, and the milestone's order puts #1441 after it. |
| #1466 | `docs/design.md` *Components and their states* and `docs/design.ko.md` *부분과 그 상태*, where #1466's issue changes the merge button's row and this work the row "A failed check's output". | #1466 | Two rows of one section: the later item merges the release branch and keeps what each `to` adds, as `skills/implement/SKILL.md` *Document layout* states. #1466 changes documents alone and is likelier to be cleared first. |
| #1420 | `docs/architecture.md` *Code runs the order, the orchestrator judges* and its `.ko.md` edition, where #1420's issue changes the sentences of a held merge. | #1420 | Other sentences of one section. The milestone's order puts #1441 after it. |

## Operational impact

None. The stored shape of a pull request and of its events, the run folder's files and the protocol stay as they are (H1, H2). An event an earlier build stored stays one event at this build's first read while its check's address is unchanged (S9).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. It frames the change of what produces the symptom, the daemon's identity of a failed check event, and orders its merge after #1463, #1435, #1466 and #1420; its build starts now and takes their work by merging the base. The real-path run with a probe pull request is the orchestrator's. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
