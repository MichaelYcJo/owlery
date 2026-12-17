# Review round 3: 1797483327-a-new-failed-check-event-shows-an-earlier-refusal

```iadd
target: 700d369f2, fixes 615deae92..700d369f2
```

This is a verifying round over a merge of the base. Round 2 at `615deae92` opened no finding and left two nits. Since then the branch took the commits that record round 2, the real-path probe, the prefix row, `pr.md`, the inspection and the broad runs. It took three clean merges of the release branch (`6f5ee0e68`, `5eda3a783`, `42cbfad48`; `git show --remerge-diff` prints no resolution for any of them). Then it took the merge `700d369f2`, whose second parent is the release branch at `8ef368789`. The round opened round 2's record first, then issue #1350 through `gh issue view 1350` (open, no comments, read on 2026-12-17), `routing.md`, and the merge's resolution through `git show --remerge-diff 700d369f2`. It held #1350's change against the merged tree, as `skills/code-review/merge-round.md` states, and only then read the work item's records at the target, the correction rows first.

The merge conflicted in `apps/desktop/test/screenshots-comments.ts` alone. The base's #1454, the work of issue #1359, moved the steps of the view `pull-request-comments` into a helper, `showComments()`, which its new view `pull-request-merges-over` also calls. The resolution put #1350's wait into that helper, after the read that draws the failed check's row and before the picks (`apps/desktop/test/screenshots-comments.ts:62-63`). So the wait now runs in both views.

The round carried these facts from rounds 1 and 2 as coordinates, and did not re-derive them: where the window's key stands (`apps/desktop/src/renderer/view/facts.ts`, `checkRowOutput`), where a refusal is held (`apps/desktop/src/renderer/check-output.ts:59-66`), and how the daemon parts two events of one check at one head (`apps/desktop/src/daemon/check-failures.ts`). It re-derived each verdict at this target. `agentory/parity.json` is not declared, so no comparison with an original was owed.

## Findings

## Confirmations

What matched: the merge lost nothing of #1350's change. `git diff 42cbfad48^2 c747fe1ad -- . ':!agentory'` is #1350's change before the merge, against the release branch it last merged. `git diff origin/release/v0.10.1 700d369f2 -- . ':!agentory'` is its change after the merge. Both list the same twelve files with the same counts of added and removed lines (executed). A `diff` of the two outputs differs only in blob ids, in the hunk offsets of `apps/desktop/src/shared/protocol-github.ts`, and in the hunk of `apps/desktop/test/screenshots-comments.ts`, where the same two added lines stand in `showComments()` instead of in the view's own steps (executed, `## Probes`).

What matched: the merge lost nothing of the base's change. The second command above lists, outside the work item's records, only #1350's twelve files, and in each one only #1350's own hunks. So every other line of the merged tree outside `agentory/` is the release branch's at `8ef368789` (executed). In `apps/desktop/test/screenshots-comments.ts` the base's helper, its leave, its view `pull-request-merges-over` with the wait for the offer's sentence, and `readsForTheMerge` all stand as the base wrote them (`apps/desktop/test/screenshots-comments.ts:49-94`, read).

What matched: the wait holds in the view `pull-request-merges-over`. The screenshot run draws `check-failed`, `pull-request-comments` and `pull-request-merges-over` in that order (`apps/desktop/test/screenshots.ts:12`, read). The leave of `check-failed` presses "Show output" once the kept text is gone, so the window holds the daemon's refusal for that failure's `since`. Then it makes the check pass, and waits until the row is gone (`apps/desktop/test/screenshots-check.ts:66-74`). The view `pull-request-comments` presses no "Show output", and neither does its leave. Its leave waits until the failed check's row is gone again, so the read that cleared the event has been stored (`apps/desktop/test/screenshots-comments.ts:69-75`). So when `pull-request-merges-over` puts the file `sample-gh.check-failed` back, the daemon stores a third failure with a later `since`. Its row shows "Show output" once the daemon has read the text, and the window still holds only `check-failed`'s refusal, whose `since` differs. `checkRowOutput` then gives no sentence and no text (`apps/desktop/src/renderer/view/facts.ts:265-266`, read). The base also made the finished work item's merge delegated, and that merge waits on lee's review in both views (`apps/desktop/test/screenshots-scene.ts`, `FINISHED_SAYS`). It held the failed check's row at "Show output" in #1454's own run. Its committed shot `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/night-watch-dark-pull-request-comments.png` shows the row of `records` with "Show output" and, under the base's key, the earlier refusal (read, the image opened). The base's code changes touch no field of a failed-check event and no event's `since` (executed, `## Probes`). In `git diff 42cbfad48^2 origin/release/v0.10.1 -- apps/desktop/src`, the changed lines that hold the word `since` are prose, plus one comment that cites `CommentEvent.since` of a comment event. No changed line names `checkOutput` or `CheckOutput`. The one changed line that names `failedChecks` is the store's copy of a pull request, which adds `changesHold` and copies `failedChecks` as before.

What matched: the comment over the wait says what is true in both views. It says that the check failed again at the head where `check-failed` left a refusal of a press, so the row ends with "Show output" and holds nothing of that earlier failure. In `pull-request-merges-over` the check has failed again at that head too, and `check-failed`'s refusal is still the window's one held read, since nothing pressed "Show output" in between (`apps/desktop/src/renderer/check-output.ts:44-66`, read). The helper's docstring calls its steps "the front of both views", and the wait is a step of both. So the helper is the right place for the wait. In the view `pull-request-comments` alone, the wait would stand after the picks and would leave the view `pull-request-merges-over` taking its shot without waiting for the row's settled state. The row stands outside that view's shot, as the next line says, so that state draws nothing there.

What matched: the work item owes no shot of the view `pull-request-merges-over`. That view scrolls the section to its foot (`apps/desktop/test/screenshots-comments.ts:89-90`), and the base's committed shot `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/night-watch-dark-pull-request-merges-over.png` holds no row of the failed check (read, the image opened). So #1350's change of what that row shows does not change what the shot draws, and `docs/design.md` *A pull request that changes the window carries its screenshots* owes no shot of that view.

What matched: whether the change does what the issue asks, and whether what worked before still works. The merge changes none of #1350's code outside the test helper, as the first line above shows, so round 1's answers on both questions hold at this target. The issue asks that a refusal show only under the row of the failure whose read met it. The key with `since` still stands at `apps/desktop/src/renderer/view/facts.ts:265`, and the base adds no other reader of the held read.

What matched: the seams the round's range touches. The merge's resolution moves a wait of a screenshot view inside the test helper, and the records commits change no code. Neither touches a seam of the code between two modules, so the round owed no break.

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.1." `apps/desktop/test/screenshots-comments.ts` stands at 94 lines. The range does not change the `File length` key of `agentory/config.json`.

The case candidates, `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, printed no line and exited 0, so no case is a candidate to judge. The range adds no case of the suite. The wait it moves drives the built app in the screenshot run, which owns the window it drives.

The suite keeps the label the earlier rounds gave it. No record of the range says the suite passed at `700d369f2`, and the broad run there is the orchestrator's.

## Nits

| What differs | Location |
|---|---|
| Carried from round 2, and not corrected at this target: G2 ends "So the check that runs again and fails again at the same head gives a second event, whose output the daemon reads anew", with no condition. G8 of the same section and the correction row give that result only where a read saw the check running again, or passed, between the two failures. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/frame/design.md:17` |
| Carried from round 2, and not corrected at this target: the changelog says the later failure's row "ends with "Show output", or says that Owlery has not read its output yet". Where GitHub gave no text of the later failure (`none`), the row ends with nothing (`apps/desktop/src/renderer/view/facts.ts:263`). | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the screenshot run passes at `700d369f2`, the views `pull-request-comments` and `pull-request-merges-over` with the moved wait among them, and whether this work item's committed shots of `pull-request-comments` still match after the base changed the scene (`apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots-app.ts`). The spawn prompt says the orchestrator is taking this run, and the round did not run it. | `apps/desktop/test/screenshots-comments.ts:62-63`, `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/screenshots/` | the orchestrator |
| The broad run at `700d369f2`, which contract rule 2 keeps from the round. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/trail/gate.md` | the orchestrator |
| A new inspection. The chain check refuses the cleared verdict: "the inspection has lapsed: merge 700d369f after its commit changed `apps/desktop/test/screenshots-comments.ts` in its resolution, outside the closing records". The merge's resolution is code that the inspector has not read. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/inspection.md` | the orchestrator, by the inspector's spawn |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff 700d369f2` | one conflicted file, `apps/desktop/test/screenshots-comments.ts`; the resolution takes the base's view steps and adds #1350's two lines in `showComments()` |
| `git show --remerge-diff` on `6f5ee0e68`, `5eda3a783` and `42cbfad48` | no resolution printed for any of them |
| `git diff 42cbfad48^2 c747fe1ad -- . ':!agentory'` against `git diff origin/release/v0.10.1 700d369f2 -- . ':!agentory'`, compared with `diff` | the same twelve files and hunks; they differ only in blob ids, in hunk offsets of `apps/desktop/src/shared/protocol-github.ts`, and in where the wait's two lines stand in `apps/desktop/test/screenshots-comments.ts`; exit 1 |
| `git diff 42cbfad48^2 origin/release/v0.10.1 -- apps/desktop/src`, its changed lines searched for `since`, `failedChecks`, `checkOutput` and `CheckOutput` eight changed lines hold `since`, each prose or a comment event's `CommentEvent.since`; none names `checkOutput` or `CheckOutput`; one changed line names `failedChecks`, the store's copy that adds `changesHold` beside it |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` | named no file, exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` | no line, exit 0 |
