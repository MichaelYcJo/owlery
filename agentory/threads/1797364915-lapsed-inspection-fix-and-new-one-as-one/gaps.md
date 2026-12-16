# Closing memo: a lapsed inspection, its fix and the new inspection as one thing in the inbox (#72)

## Not verified

| Item | Who must answer |
|---|---|
| Done when 1 on the real path, which phase 3's run applies first: a failed check of a pull request of Owlery's own, picked in the view and handed with one press, starts the daemon's chain on a real crafter's session whose prompt carries what GitHub gave of the failure, and the way back pushes the new head. Phase 1's cases run the hand, the batch and the prompt through a daemon with the fake adapter and a stand-in for `gh`, which shows the case's own answers and no session's or GitHub's. | phase 3's run on the real path, the orchestrator's (`frame/plan.md` *Phases* row 3, `frame/questions.md` Q2) |
| W10's cut between the batch's commit and the mark of `taken`: no case starts a second daemon on the first's folders after such a cut. Read: the mark is never stored, so the next daemon reads the event open, and a second hand of it meets the open batch, which `comment-send.ts#batchOpenSays` refuses. | the proofer of the round that reads phase 1, against `apps/desktop/src/daemon/comment-send.ts#sendRefused` and `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.handPullRequestComments` |

## Not done

- `test/daemon-merge-pull-request.test.ts` "refuses, with the daemon's sentence and no gh, a work item with no branch" failed once in the run of the 179 files at `07855dd48` and passed three runs of three alone there. The case counts every call of `gh` between a press and its answer, so a read of the watch that lands in that window fails it. Phase 1 changed what a read of the watch stores and not when it runs, so the failure was not chased.
- `test/pull-request-comments-view.test.ts` "scrolls the Changes tab to the first line of a comment on a file longer than the tab" failed the first slowed run of the file at `07855dd48` and passed the second. It passed alone and slowed with the source as `9e25f656b` holds it. Phase 1 did not change it, so the failure was not chased.
- The window keeps the refusal of a read of a failed check's text by the check's name and head (`apps/desktop/src/renderer/view/facts.ts#checkRowOutput`), so a new event of the same check at the same head shows the refusal an earlier event's read got. The shot of the view `pull-request-comments` shows it, after the view `check-failed`. That is #70's behaviour and outside this work item's scope.
