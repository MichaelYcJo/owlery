# Implementation Plan: the pane-links cases take the pointer off a link's card, and a missed card says what reached the page

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The harness takes the pointer on past a card that stands under it, by the card's own box as the page gives it once the pointer has moved | a card that shows late, or one taller than today's, still ends with the pointer off it | chosen: what produces #879 is the place the harness moves to (F1 to F3). Once the pointer is off the link no new card comes, so one read of the box after the move is enough, and no height is assumed |
| A clause in the failure's message of what reached the page (H1) | the clause lists more than the one cause, and the reader has to pick it | chosen: #1681's failures say only that the card did not come, and each candidate of F7 to F9 leaves another mark in the page |
| The notes stand in `apps/desktop/test/pointer-notes.ts`, a module of the suite, and not in the app | the page is loaded again and loses them | chosen: the app gains no code that only a test reads. The module is a new subject, what reached the page, beside the harness, which moves the pointer |
| Which cell past the card the pointer goes to, and how the harness reads that it is on one | the cell chosen holds a link | left to the build: L1 to L3 hold the result, and no other program reads the cell |
| How the page's events are noted, how the harness's own moves are told from others, and the clause's exact words past what H1 states | two entries read alike | left to the build: a person reads the clause, N1 to N3 hold what it must tell apart, and no program parses it |
| A further statement of R1 that the search did not print | a comment goes on naming the old place | left to the build: the inspector reads it, in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A case that moves the pointer off a link ends with the pointer off its card too, so the two cases of #879 no longer hang. *Scope* items 1 and 2, R1 | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts test/pane-menu.test.ts test/find-bar.test.ts test/terminal-basics.test.ts`, and `test/pane-links.test.ts` once more with `OWLERY_TEST_SLOW=1`; `pnpm run typecheck`. The new case is shown red on the harness as it stands. The run on the real path of #879's *Done when* is the orchestrator's, since it needs GitHub's runner: a draft pull request into `main` from this branch once the phase is committed, whose `app` job is run ten times in turn, beside the review. **Its bound is 240 minutes.** Its stages are the job's wait for a runner, its install and its build, and the built-app files, ten times over. Outside the repository it stands within GitHub's five macOS jobs at once for the account, the wait for a runner, which was 5 to 10 minutes at the three reruns read on 2026-12-24, and a job of 10 to 15 minutes that day. The run ends early at the first failure of a case of `test/pane-links.test.ts`, whose message is read, and at any other failed case, which breaks the count (`docs/roadmap.md` *Releases and the tracker*). Where ten jobs in a row pass, the pull request closes `#879`. Where the bound or a break comes first, #879 stays open and the count goes on from the merge, as that section has it | fc1ca7ad2 |
| 2 | nothing | A missed link, card or address says in its message what reached the page meanwhile. *Scope* items 3 and 4, H1 | In `apps/desktop`: the commands of phase 1, with `test/pane-tabs.test.ts`, `test/built-app-gh.test.ts` and `test/built-app-navigation.test.ts`, which start the app through the harness, where the phase changes its start. N1 to N3 run in the built app, with a real change of the window's size and a real move. Each is shown red with the note it names removed. No run shows #1681's cause, so the phase closes nothing and the pull request says that it is part of #1681. A later failure is the act that first uses the clause, and whoever reads it writes it on #1681 | 7d2c64ede |

Each phase can merge without the other.

## Overlap with the release

None of the release's other items meets this work. Their frames and branches were read on 2026-12-25, #927, #1248, #1641, #1266, #1987 and #2004, with release 0.20.0's open ones, #1094, #469, #1258, #1696, #703 with #735, and #1995. None names or changes `apps/desktop/test/terminal-pane.ts`, `apps/desktop/test/pane-links.test.ts` or `apps/desktop/src/renderer/links.ts`, and this work changes no document. So it merges in any place, and first where it is ready first, since every other item's broad gate runs these cases.

## Operational impact

None. The work changes files of `apps/desktop/test/` alone. The app, its data and its dependencies stay as they are, and this pull request does not carry the version's move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issues proposed: nothing. #879's cause was measured and its count of ten hosted runs is mine, bounded at 240 minutes. #1681's cause was not found in 390 rounds, so the work takes its evidence alone and that issue stays open after the merge, which the release's report says. The merge waits for the tag v0.20.0. The two parts beyond the issue are lines of #2006 | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `test:` | The suite's cases alone change; the app does not | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | The work closes neither issue. #879 stays open at four hosted runs in a row of the ten its *Done when* asks, and the hosted runs of the job `app` after the merge go on with the count | GitHub gave no macOS runner to three of seven attempts, so ten could not be had within the bound, and no attempt that ran failed in the file. The cases' change stands on what the frame read of the cause | #879's comment of 2026-12-15, which gives its *Done when*; `CLAUDE.md` *Work items across sessions and machines*, the rule on a run's bound |
