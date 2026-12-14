# Plan: 1797210820-a-work-items-folder-moved-away-and-back-leaves-its-open-file-read-only

The work item has no frame of a framer (`routing.md`, Planning: the session). This file holds the orchestrator's judgments of the run alone.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-14 | Which prefix the pull request's title takes: `fix:`, closing #1225 | The diff mends a defect a person meets in the window, a file left read-only after its work item's folder came back, which #1083's held hand acts brought; `fix:` is the prefix the repository's history gives a defect mended, as #1217 took | The owner's convention for commits and pull requests, and #1225's *Done when* |
| 2026-12-14 | What the daemon compares: whether each open work item's folder stands, kept from the last read of the counts, and not the last `handHeld` it sent | The folder is the one arm of `work-item-start.ts#whyNothingStarts` no event tells the daemon of: an archive, a restore and a delete each send the list as they happen, and a session's start or end sends it too. Keeping the last `handHeld` sent per client would compare every arm, each already sent at its own event, at the cost of a copy of the list kept beside the tree; the folder's presence alone is one `existsSync` per open work item at each read, which `whyNoRun` already pays at each list | `apps/desktop/src/daemon/daemon-reads.ts#readCommits` and `apps/desktop/src/daemon/work-item-start.ts#whyNothingStarts`; the plugin's `skills/core/SKILL.md` *The rule a mechanism is kept against* ("Nothing is kept beside the tree to stay in step with it") |
| 2026-12-14 | Whether a read that first meets a work item counts its folder as a change: no | The first read after the daemon starts, or after a work item is created, has nothing to compare against, and the list that goes out at a hello or at the creation already carries `handHeld` as the folder stands then; counting it would send one list more at every start | `apps/desktop/src/daemon/daemon-reads.ts#folderMoved` |
