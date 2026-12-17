# Closing memo: 1797483336-a-dialogs-foot-covers-the-card-edge-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| closed The issue's first *Done when* item and S1: the first case of `dialog-foot.test.ts` passes in the `app` job on the hosted macOS runner at this work item's head. The build took no run there, since only a pull request into `main` runs that job (`frame/design.md` G7) and the build opens none. | The orchestrator's draft pull request #1423 into `main` (closed unmerged, its branch deleted), at this branch's head `f99daeafb` plus one probe file: in run 49993872125 the `app` job on the hosted macOS runner passed `test/dialog-foot.test.ts`, 3 tests. The job's one failure was a case of `test/files-view.test.ts` at its line 182, a file this work does not change, which *Scope* item 5 reads as that file's own. |
| closed S5 and `frame/questions.md` Q1: that the hosted runner's page stands at one pixel to the point and that the old reading's left point stood on the foot there. G3 measured it on the owner's Mac with `--force-device-scale-factor=1`, and no run has read the runner's own `devicePixelRatio` (G5). | The same job printed `PROBE-1416` with `devicePixelRatio` 1 and the display's `scaleFactor` 1 (1024 by 768); for `work-item-dialog` the card read `[385,845,126]` and the foot `[386,829,125]`, and the old reading's left point stood on `foot`, its right on `dialog` and its lower on `form`, as G3 measured with `--force-device-scale-factor=1`. |
| closed The release's pull request applies first: the issue's third *Done when* item and S6, the `app` job of the release's pull request into `main` passing `dialog-foot.test.ts` after this work item merges. | Re-homed to #1416, whose third *Done when* item is this run and which stays open until the release's pull request merges into `main`. The orchestrator merges that pull request only after it reads every check of its head as passed (`docs/roadmap.md` *Releases and the tracker*), so the `app` job that runs `dialog-foot.test.ts` there answers the row before #1416 can close. A comment on #1416 names it. The settle of release 0.10.1. |

## Not done

The suite has no switch that starts the built app at one pixel to the point on the owner's Mac. The build used one in its scratch clone alone, as `trail/phases/phase-1.md` records, and left `apps/desktop/test/built-app.ts` as it stood. A switch of the suite's own is the follow-up issue that `frame/design.md` *Scope* Out names, which the orchestrator files and whose saving is measured before it is built.
