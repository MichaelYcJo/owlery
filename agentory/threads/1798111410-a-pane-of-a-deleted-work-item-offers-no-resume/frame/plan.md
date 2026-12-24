# Implementation Plan: a pane of a deleted work item offers no resume

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The offer is absent while a delete or a removal is under way (H2) | A refused act leaves the pane without its offer until the next lists | chosen: the daemon refuses the resume then, and *Scope* item 3 ends the failure scenario |
| A removal that keeps the work items holds them, and every start reads the hold (H1) | A start a person sends during the removal is refused, and a chain that reaches its next step meanwhile stops, where it started and made the removal fail | chosen: a delete does the same, and the person asked for the removal |
| The offer reads the two acts after the archive and before the folder | none | chosen: git removes the folder during a delete, and the pane would say "folder is gone" for a moment |
| The check for a session that started while an act ended the others stays | No case of a removal reaches it any more | chosen: an archive, a delete and a removal share it, and it stands behind the hold |
| A refused act sends the lists after its error, wherever it held its work items, also where it ended no session | One more list at a refusal | chosen: the archive does so, and the daemon needs no second record of what it ended |
| Where the hold of a removal stands and how the offer learns of it | none | left to the build: no other person, program or phase reads it |
| Which test files take the new cases of S1 to S4, and their titles | none | left to the build: nothing matches them by spelling |
| A further comment of the code that lists why nothing starts, beside those of R2 | A reader of that comment misses the removal | left to the build: the proofer reads what the build rewrote in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | An ended pane offers no resume while its work item is deleted or its repository removed, nothing starts in the work item during the removal, the offer comes back where the act is refused, and the case of the lists' fields waits for the verdict it reads. *Scope* items 1 to 4, H1, H2, R1, R2 | In `apps/desktop`: `pnpm run typecheck`, then `node scripts/test-in-electron.mjs test/<file>` for `conversation-start`, `work-item-start`, `archive-delete`, `view-pane`, `daemon-resume`, `daemon-repositories`, `daemon-repositories-panes`, `daemon-work-items-archive-panes`, `daemon-archive`, `daemon-archive-panes`, `daemon-request-without-folder`, `daemon-creation-panes`, `citations` and `file-sizes`, each with `.test.ts`; `node scripts/documents-check.mjs` from the top. The built-app suite falls to the broad gate. S1 to S4, both *Done when* items of #1952: the new cases on a running daemon, with real git, driven by a client's messages, red against the code before the change. A command stands in for the agent, since what is promised is that it does not start. S7, the *Done when* of #1961: the case with each read of git 700 ms slower under the hold of `frame/grounding.md` F5, red before and green after. No run is the orchestrator's | db8148a84 |

The phase is one crafter's spawn. #1961's part touches one test file and could merge on its own.

## Overlap with the release

Read on 2026-12-24, in the worktrees. The frames of items 1, 3, 4, 7, 8 and 9 held a scope then. Those of items 2 and 5 did not yet, so item 5's issues were read, and item 2's subject was taken from the milestone.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| Item 5, #1935 and #269 | `apps/desktop/src/daemon/daemon-work-items.ts`, the delete, and the refusal it answers; a git that is ended at a limit is one more refused delete, after which *Scope* item 3 sends the lists | #1952 | This work is the smaller. The later one then only checks that its new refusal passes the same end |
| Item 3, #1959 and #1936 | `apps/desktop/src/daemon/daemon-work-items.ts` and `apps/desktop/src/shared/protocol.ts`, at the rename, which this work does not touch | #1952 | The places are apart, and the smaller diff is likelier to be cleared first |
| Item 8, #1645 | `docs/design.md` *Components and their states* and its Korean edition, in another row | whichever is cleared first | The rows are apart, so either order merges without a choice |
| Items 1 and 4, #1940, and #1943 with #1953 | `docs/architecture.md` and its Korean edition, in other sections. Where one touches a comment R2 names in `apps/desktop/src/daemon/daemon-chain-start.ts` or `daemon-pull-request.ts`, the lines are apart | #1952 | Same as item 3 |
| Item 9, #1148 | The local check reads this design's `## Rule changes`, which stands in the items form the pull request's check reads today | #1952 | An item that adds a check merges after the content the check reads |

Item 7 (#1938, #1948) names no file or section this work changes. Item 2 (#1941, #1942) meets none by what the milestone says of it; the orchestrator reads its frame once it stands.

## Operational impact

No migration, no variable and no dependency. No message between the window and the daemon changes its form. A `start`, a `resume` or another act in a work item whose repository is being removed is now refused, where it was taken. The diff touches comments under `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` selects, though nothing the window draws in a committed shot changes, and the work item commits no shot. The pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | What the reading of the frame against the issue proposed: 0 proposals, 0 agreed, 0 agreed with a change, 0 rejected. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-24 | Which prefix the pull request's title takes: `fix:` | A resume that was offered and refused, or that made a removal fail, is no longer offered; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
