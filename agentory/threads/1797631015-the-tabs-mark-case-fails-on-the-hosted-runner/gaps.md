# Closing memo: 1797631015-the-tabs-mark-case-fails-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| closed A5 of `frame/design.md` *User scenarios & acceptance*: the U7/U13 case of `apps/desktop/test/unsaved-edit-kept.test.ts` passes in the `app` job on GitHub's hosted macOS runner, at the branch's head. Phase 1 ran the case on the owner's Mac alone (`trail/phases/phase-1.md`); the build's machine has no hosted runner. | Answered by the orchestrator's run through the draft pull request #1584 into `main`, opened at `5b0f20251` at 22:30:14Z on 2026-12-18 and bounded at 23:30:14Z: `node scripts/checks-wait.mjs 1584 5b0f20251… --until 2026-12-18T23:30:14Z` printed "every check passed", the job `app` concluding at 22:42:29Z with `unit (1)` to `unit (3)` and `check`. The draft was closed unmerged. The fix pass after it (`a1381ce72`, `a28aec3e5`) adds a hook that runs after a failed case alone, so the passing case's run stands. |
| The issue's second *Done when* item: the merge of this work item into the release branch applies the fix to the release's pull request into `main` first, and that pull request's `app` job then passes the U7/U13 case. No run of phase 1 reaches that pull request. | the run of `check` on the release's pull request into `main` at the merge of this work item into the release branch, which the orchestrator of the release reads, as `frame/plan.md` *Phases* row 1's *Verified by* cell names the act and its party |

## Not done

nothing
