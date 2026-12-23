# Implementation Plan: a work item whose worktree is gone frees its base's turn

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Every read that reaches the judgment of the merge reports to the turn, also one that cannot make the judgment | A failure of git that passes by itself frees the turn, and the next work item is brought up beside the holder: one gate and one hosted run that the holder's merge can waste. | chosen: the missing report is what produces the symptom (`frame/grounding.md` F1, F2), and a wait with no end costs more than one bring-up. |
| The structure stays: one turn for each base, in memory, freed by reports and by the store | A later return added to the merge read before the report brings the defect back. | chosen: its premise, that a read of the holder comes again and again while its pull request is open, was checked by the probe (`frame/grounding.md` F2). S1 to S4 each have a case. |
| A call of `gh` that fails keeps the turn (S5) | A holder whose pull request alone never reads keeps the turn until the person archives it, takes the merge back or merges it. | chosen: the read found nothing of the work item, and freeing there would lose the turn at each break of the network. |
| Whether the four places share one report or each make their own, and how the report spells that no merge can be judged | | left to the build: the turn alone reads the report. |
| How the cases of S1 to S4 share their set-up, and which file holds S5's | | left to the build: no other party reads it. |
| Each further comment that states today's list of what frees a turn | | left to the build: the proofer reads which ones it rewrote in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The next work item of a base is brought up once a read finds that the one ahead has lost its folder, its branch or its records, or cannot judge its merge. *Scope* items 1 to 4. | In `apps/desktop`, the files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, run from the repository's top, prints, each through `node scripts/test-in-electron.mjs`. The build ran the 16 of its 242 that hold the watch, the merge, the pull request and the turn, and the broad run answers for the others, the built-app files among them; and `pnpm run typecheck`. The issue's *Done when* item is S1's case: the daemon's own watch and bring-up on real git, with a folder really removed. `gh` is a stand-in there, because a run on GitHub pushes a branch and merges a pull request, which no agent may do. What the case shows does not turn on GitHub's answer, which is the same before and after the folder goes. | 01d8bbc6d |

The phase is less than one crafter's spawn, so nothing is cut out of it.

## Overlap with the release

Read on 2026-12-24: each item's issue, and its frame as it stood in its worktree, not committed. #1855 had no plan yet.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1884 (with #1878, #1877) | `apps/desktop/src/daemon/daemon-pull-request.ts`, where it calls a new module for an archived work item's read | #1894 | This is the smaller change. The file is near its limit (`frame/grounding.md` F6), so the later one counts its lines again. |
| #1892 (with #1510) | the same file, in the pull request stage and the store of a merge; and `docs/architecture.md` with its Korean edition | #1894 | As above, and no rule of one reads the other's. |
| #1875 | the same section of the two documents, in the rule on a merge git cannot make | either | The rules do not meet, and no file of code is shared. |
| #1876, #1271 (with #1084) | the two documents, in other rules | either | No file of code or test is shared. |

#1855 (with #1538) changes the window's lists and shares no file by its issue.

## Operational impact

No migration, no environment variable, no dependency, and no change of the protocol or of a stored file.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | The next work item of a base waits with no end behind one that Owlery can no longer merge. | AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
