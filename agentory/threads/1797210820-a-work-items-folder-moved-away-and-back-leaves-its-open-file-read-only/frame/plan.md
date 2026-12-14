# Plan: 1797210820-a-work-items-folder-moved-away-and-back-leaves-its-open-file-read-only

The work item has no frame of a framer (`routing.md`, Planning: the session). This file holds the orchestrator's judgments of the run alone.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-14 | Which prefix the pull request's title takes: `fix:`, closing #1225 | The diff mends a defect a person meets in the window, a file left read-only after its work item's folder came back, which #1083's held hand acts brought; `fix:` is the prefix the repository's history gives a defect mended, as #1217 took | The owner's convention for commits and pull requests, and #1225's *Done when* |
| 2026-12-14 | What the daemon's read compares: why a person's hand act is held in each open work item now, against the reason the list last given carried, kept per work item as the list is composed (`daemon-work-items.ts#heldMoved`); not whether the folder stood at the read before, which `da422dd5` compared first | `da422dd5` kept whether each folder stood at the last read and counted a change of it. `apps/desktop/test/file-edit.test.ts` still failed at its E15 case with it on the same Mac: E10 keeps the folder away for about 400 ms, no read of 3 s fell in that time, and the list the archive case's restore sent then carried "gone", so no read ever saw a change of the folder while the client held "gone". What the client holds is what the list last carried, so the read compares that. Every other arm of the reason, an archive, a restore, a delete and a session's start or end, already sends the list at its own event, so the comparison sends a list only where the folder moved under one | `apps/desktop/src/daemon/daemon-reads.ts#readCommits`, `apps/desktop/src/daemon/work-item-start.ts#whyNothingStarts`, and the run of `test/file-edit.test.ts` at `da422dd5` |
| 2026-12-14 | Whether a work item no list has carried yet counts as a change: no | Its first list carries the reason as it stands then, at the hello or at the creation, so a read before that has nothing a client holds to compare against | `apps/desktop/src/daemon/daemon-work-items.ts#heldMoved` |
