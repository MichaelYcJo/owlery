# Closing memo: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

## Not verified

| Item | Who must answer |
|---|---|
| the broad gate, `node scripts/gate.mjs`: the whole suite and the typecheck over the work item's tree | the orchestrator, by its broad run after the review rounds settle |
| the time one read of the branches takes with the count of the build's commits, for a branch of 500 commits against one of 2, measured at a load near the 2 to 4 of issue #377's measurement: phase 2 measured it at loads between 15 and 27, where the times did not separate the build from its base, and recorded the process counts alone as held (`apps/desktop/measurements/daemon-git.md` *The read of the build's commits, issue #570*) | the orchestrator, who takes the run where the machine is quiet and closes this row, as the AgenticSeal plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives it the runs on the real path a crafter could not take as the cell asks |

## Not done

Phase 1 did not run 127 of the 128 test files that `node apps/desktop/scripts/tests-reading.mjs` prints for `apps/desktop/src/shared/protocol-work-item.ts`. The phase changed a type and its comment, and the module's emitted code is the same byte for byte, so none of those files can fail on it. `trail/phases/phase-1.md` *The change adds no behaviour a case of the suite can see* gives the command and its result. The broad gate runs them.

Phase 2 did not run at the base the two cases that failed under the load of its run of 102 files and passed in a smaller run at its head: `apps/desktop/test/daemon-route-commit.test.ts` *tries a change whose commit keeps failing again after a wait that doubles* and `apps/desktop/test/pr-check.test.ts` *passes the records a cleared chain of two rounds*. A run at the base under the same load is what tells a flaky case from one this work slowed, and the broad gate runs both again. `trail/phases/phase-2.md` *The runs of the set* gives the runs.

Phase 3 did not see the lines of S2 and S3 of `apps/desktop/test/view-approval-line.test.ts` *reads the crafter's place by the count of the build's commits …* red apart from the line of S1, which stands before them and stopped the case each time. Each of them reads the count that the mutant dropping `buildCommits` changes, and no probe removed the line of S1 to show them alone. `trail/phases/phase-3.md` *Seen red* gives the runs.

Phase 3 did not rerun the whole built-app batch after `75ce28f1`, which changed `apps/desktop/test/approval-line.test.ts` alone and no path the built app is built from. The batch at `df11d486` passed every other file, and the changed file passed alone at `75ce28f1`. `trail/phases/phase-3.md` *The runs of the set* gives the runs.
