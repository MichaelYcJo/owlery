# Implementation Plan: a work item whose checks never come gives its base's turn on

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Hand the merge of the base over where a pull request in conflict lacks its check | GitHub's word is out of date, and the chain would start for nothing. Git is asked before any start, and a head that holds the tip is held (S3) | chosen: it changes what keeps the check away (`frame/grounding.md` F2, F3) |
| End the turn at two reads in a row that give nothing to wait for, with an answered read of another work item between them | GitHub is slow to start a run and a window connects twice in that time, so the turn ends early and one more bring-up runs | chosen: the other work item's answered read is the fact that GitHub answers, and the second read is the fact that it still gives nothing for this one (F5, F8) |
| End the turn at six hours of a check that has not ended | A job waited for a runner and then ran for long, so the turn ends early and one more bring-up runs | chosen: what produces the wait stands outside the repository (F4), and GitHub gives no fact that tells a check that never ends from a long one. The number is GitHub's own limit for a job on its runners, and the other limits that bound it stand in F6 |
| Keep H1 and H2 in the files of the turn | `apps/desktop/src/daemon/base-bring-up.ts` grows | chosen: it answers for when a turn is free, and has the room (F11) |
| The names of the units, the daemon's option and the marks of the stand-in, and how a read of the runs reaches the turn | none | left to the build: no other person, program or phase reads them, and the results in S4 to S9 hold on either way |
| The sentence's words | none | left to the build: S10 states what it says, and nothing matches its text |
| Further comments and cases that state the old fact, beyond *Scope* item 6 and `## Removes` | a reader is told that a failed call keeps the turn | left to the build: the reader is the proofer, and it reads what the build found in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A pull request that conflicts with its base and lacks its check has the merge of the base handed over, in place of waiting for a check GitHub does not start. *Scope* items 1, 6 for `mergeOwed` and the protocol's comment, 7 for S1 to S3, and 8 for the first change of each edition | in `apps/desktop`, `node scripts/test-in-electron.mjs test/<file>` for each of `pull-request-owed.test.ts`, `daemon-merge-pass.test.ts`, `daemon-bring-up.test.ts` and `watch-merge.test.ts`. For S1, the daemon with real git in `daemon-merge-pass.test.ts`. The run against GitHub is `frame/questions.md` Q2 | fe40c8e33 |
| 2 | nothing of phase 1's; it comes second because both change the same rule of the architecture document | A holder whose checks do not come, never end, or cannot be read gives its base's turn to the next work item, and its pull request says so. *Scope* items 2 to 5, the rest of 6, 7 and 8, with H1, H2 and H3 | the same command for each of `base-bring-up.test.ts`, `daemon-bring-up.test.ts`, `daemon-stage-turn.test.ts`, `daemon-merge-pass-limit.test.ts` and `watch-merge.test.ts`. For S4, S6 and S8, the daemon with real git in `daemon-stage-turn.test.ts`; `gh` is a stand-in there, since GitHub cannot be made to fail for one pull request or to leave a check unended on request | 65a5c8cc0 |

Each phase is one crafter's spawn. The two make one pull request.

## Overlap with the release

Read 2026-12-24, when no other item had committed a frame. The files are what each issue points at, so an item's own frame may name others.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1707, with #1772 | `apps/desktop/test/daemon-bring-up.test.ts`, whose case #1772 is about, and possibly `apps/desktop/test/bring-up-world.ts`, whose stand-in this work extends | #1707 | It changes cases alone, and this work puts its daemon cases in other files. Merging it first lets this work's rounds read the settled waits |
| #1569, with #967 | `apps/desktop/src/daemon/daemon-pull-request.ts`: that work the pull request stage and the press beside it, this one the watch's read. The file has 11 lines left | whichever is cleared first | They change different units. The one that merges second counts the file's lines after it merges the base, and moves content out where the limit is passed |

#1301, #1902 and #1910 meet this work in no file their issues point at.

## Operational impact

None: no migration, no environment variable, no dependency. The watch makes one more call of `gh` at a read that finds no check listed for the work item that holds a turn.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | The work ends a wait with no end, and adds no press and no setting | `docs/roadmap.md` *Releases and the tracker* |
