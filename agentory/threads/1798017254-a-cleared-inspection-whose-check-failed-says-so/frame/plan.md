# Implementation Plan: a cleared inspection whose check failed says so on every surface

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| "Merge" stays pressable where the two answers stand apart, and its sentence names the check and its title (S11, S12) | In a repository that does not require the check, a person who does not read the sentence merges a head the check refused, and only a revert takes it back. | chosen: the press is the person's own merge by `docs/aicd.md` *What holds for every workflow* item 7, and GitHub refuses it wherever the base's rules require the check. A disabled button would gain a person nothing in a repository that requires the check, and in one that does not it would send them to GitHub's page, which merges the same head. `frame/questions.md` Q1 offers the other answer. |
| One judgment in the module #1387 made, read by every surface (H1) | A surface that judges for itself drifts from the others, as the line and the foot do in `frame/grounding.md` F4. | chosen: the structure stands and has one owner. Its premise, that every fact reaches the window, was checked (F2). |
| H1 also asks that the pull request's list of checks reads the run of `inspection` failed, and reads the last check the list holds only where the cut list does not hold that run | A failed `inspection` whose run waits for a rerun is not said until the rerun's time is over, 10 minutes at most after the run ended. | chosen: the line reads that run as running, and the surfaces would contradict it (F4). The checks together read failed while that run waits wherever another check failed, so they do not answer for it (round 1, finding 1). The list holds the failed checks first, so its last check answers for a run it lacks, but for a list of 50 failed checks (round 2, finding 1). The 10 minutes are `apps/desktop/src/daemon/unplaced-checks.ts`'s, and this work sets no number. |
| The failed check's notification takes new words, and none is added (S4 to S6) | A failure told before the daemon read the branch says the plain words, and no second notification corrects it. | chosen: one failure is told once, and the line says the rest. |
| The line names `inspection` before any other failed check where the two answers stand apart (S2) | The line does not name the other failed check. | chosen: each failed check has its own notification and its own row in the view. A failed suite is a crafter's to fix, and two answers that disagree are the person's to look into. |
| The summary counts such a work item by its line's state (W9) | It no longer stands among the first lines of the summary. | chosen: "1 cleared" would say that it is done while its line waits for the person. |
| The two screenshot views stand in `apps/desktop/test/screenshots-check.ts` | None found. | chosen: that file holds the views on a check of the finished work item's pull request, which these are. |
| How each surface receives the judgment, such as which argument a drawing function takes | | left to the build: the window alone calls these functions. |
| Which test file holds each logic case, but for the one S11 names | | left to the build: the check lines of the documents name the files, and the build writes both. `apps/desktop/test/view-line.test.ts` is near the size bound (`frame/grounding.md` F10), so a case may stand in `apps/desktop/test/inspection-apart.test.ts`. |
| Each further comment, docstring or case that states today's words of a changed surface | | left to the build: the proofer reads which ones it rewrote in `trail/phases/phase-1.md` under `## What this phase found`. |
| The title the scene's stand-in gives, and the name of the file that switches it | | left to the build: the scene alone reads both. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Where Owlery reads an inspection cleared and GitHub's check `inspection` failed at the same commit of an open pull request, the line, its notification, the preview, the approval line, the inspection sheet's head, the summary and the merge button each say both. *Scope* items 1 to 5, and item 6 but for the row on the screenshot run. H1 and H2. | In `apps/desktop`, `node scripts/test-in-electron.mjs` with the files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, run from the repository's top, prints. `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, and `pnpm run typecheck`. The issue's third *Done when* item is the cases of S1 and S11. For its first two items, a built-app case draws the line, the preview and the button through a stand-in for `gh`, as the case of #1387 in `apps/desktop/test/pull-request-comments-view.test.ts` does. Their run on the real path is the orchestrator's, before the preflight, since it opens a pull request on GitHub, which contract rule 6 withholds from every agent: a probe pull request whose head holds an inspection the daemon reads cleared and a record the check refuses, as #1387's run on 2026-12-18 made. With the branch's app following it, the line, one notification, the preview and the button say W1, W2, W4, W7 and W10 with the title GitHub lists. Nobody presses "Merge" there. | 873d3e696 |
| 2 | H1, H2 | The screenshot run draws a cleared work item whose check failed, once in its view and once on its line, and the pull request carries the shots. *Scope* item 7, and the row of `## Rule changes` on the screenshot run. | `node scripts/test-in-electron.mjs` with the files `tests-reading.mjs` prints for the phase's paths, `test/screenshot-command.test.ts` among them. `pnpm --filter @owlery/desktop run screenshots`, the command `screenshots` of `Heavy commands`, which starts the built app and gives the shots of the two views. The shots are read against `docs/design.md`. | 144da65d0 |

Each phase is one crafter's spawn, and the work is one pull request, so nothing is cut out of it.

## Overlap with the release

Read on 2026-12-23. The frames of #281, #1842, #1837 and #1861 each held a heading and no design yet, so each row reads the item's issue.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #281 (with #283) | `docs/design.md` and `docs/product.md` with their Korean editions, where the person is told that a file was kept aside. No source file is expected: #281 changes the daemon's readers of whole files, and this work only the window. | #1542 | Other sections of the same documents. This work changes no store and is the smaller diff, so it is likelier to be cleared first. |
| #1842 (with #1859, #1857) | `docs/product.md` and `docs/design.md` with their editions, where the view speaks of a reversed decision. Where #1842 adds a screenshot view, also `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/fixtures/sample-gh/gh` and the list of views in `docs/design.md`. | #1542 | The lists of views take one entry each, and the later merge keeps both. |

#1837 changes the daemon's close of a release and #1861 a pane's terminal, and neither meets this work.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol or of a stored file. An older daemon sends the facts #1387 added or none, and the window then says what it says today.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | The issue reports a defect: surfaces say "Cleared" and offer a merge with no word of the check that failed at the same head. | the prefixes of `skills/commit-pr-convention/SKILL.md` |
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | Read at the commit that adds the frame. Each *Done when* item has its scenario: the line and the notification in S1 to S6, the merge sentence in S11 and S12, the cases in S1 and S11. The press stays offered by the default of `frame/questions.md` Q1. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
