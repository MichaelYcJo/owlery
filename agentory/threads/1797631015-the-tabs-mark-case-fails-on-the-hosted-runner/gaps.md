# Closing memo: 1797631015-the-tabs-mark-case-fails-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| A5 of `frame/design.md` *User scenarios & acceptance*: the U7/U13 case of `apps/desktop/test/unsaved-edit-kept.test.ts` passes in the `app` job on GitHub's hosted macOS runner, at the branch's head. Phase 1 ran the case on the owner's Mac alone (`trail/phases/phase-1.md`); the build's machine has no hosted runner. | the orchestrator, through the draft pull request into `main` that `frame/plan.md` *Phases* row 1's *Verified by* cell gives it, within that cell's bound of 60 minutes, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has the orchestrator take the run and close this row |
| The issue's second *Done when* item: the merge of this work item into the release branch applies the fix to the release's pull request into `main` first, and that pull request's `app` job then passes the U7/U13 case. No run of phase 1 reaches that pull request. | the run of `check` on the release's pull request into `main` at the merge of this work item into the release branch, which the orchestrator of the release reads, as `frame/plan.md` *Phases* row 1's *Verified by* cell names the act and its party |

## Not done

nothing
