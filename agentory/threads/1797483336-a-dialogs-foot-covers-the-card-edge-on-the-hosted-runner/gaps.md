# Closing memo: 1797483336-a-dialogs-foot-covers-the-card-edge-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| The issue's first *Done when* item and S1: the first case of `dialog-foot.test.ts` passes in the `app` job on the hosted macOS runner at this work item's head. The build took no run there, since only a pull request into `main` runs that job (`frame/design.md` G7) and the build opens none. | the orchestrator, by the draft pull request into `main` of `frame/design.md` *Scope* item 5, read before the inspection (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| S5 and `frame/questions.md` Q1: that the hosted runner's page stands at one pixel to the point and that the old reading's left point stood on the foot there. G3 measured it on the owner's Mac with `--force-device-scale-factor=1`, and no run has read the runner's own `devicePixelRatio` (G5). | the orchestrator, from the line opening `PROBE-1416 ` in the same draft's `app` job log (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| The release's pull request applies first: the issue's third *Done when* item and S6, the `app` job of the release's pull request into `main` passing `dialog-foot.test.ts` after this work item merges. | the orchestrator of the release, reading the release's pull request's `check` run after this work item's merge |

## Not done

The suite has no switch that starts the built app at one pixel to the point on the owner's Mac. The build used one in its scratch clone alone, as `trail/phases/phase-1.md` records, and left `apps/desktop/test/built-app.ts` as it stood. A switch of the suite's own is the follow-up issue that `frame/design.md` *Scope* Out names, which the orchestrator files and whose saving is measured before it is built.
