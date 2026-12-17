# Review round 3: 1797457423-stage-share-of-usage-window

```iadd
target: 18a2ed82c, fixes 69e4ca016..18a2ed82c
```

This is a verifying round after the withheld inspection, and it judges three things only: the merge `a96009b8e` of the base, the corrected sentences of `changelog.md` and `gaps.md`, and S12 of `frame/design.md` with its correction row. Round 2 closed no finding, so there is no close to answer. Round 2 held the two lines of `docs/design.md` and `docs/design.ko.md` of `6252a2430`, which the merge's resolution now carries, and this round re-derived their place in the merged rows below. The round read issue #1101 as far as it bears on these three things: the share of each window beside a stage's cost, and no share where the value is absent. No fact of an earlier round is carried as a verdict.

## Findings

None. The merge keeps each side's words whole and once, the corrected records state what HEAD and the committed shots show, and S12 and its correction row match the shots.

## Confirmations

What matched: whether the merge's resolution keeps each side's words whole, standing once, in both editions. The row "A row of a list of records" stands at line 464 of `docs/design.md` and of `docs/design.ko.md` at the merge base `ee5aeacb0`, at this branch's parent `69e4ca016`, at the base `42fc84549`, at the merge `a96009b8e` and at HEAD. This round split each whole file into one word per line at each space, ran `git merge-file -p` over the branch's parent, the merge base and the base's side, and compared its output with the merge's file at `a96009b8e` with `diff`. The merge-file run reported no conflict and `diff` printed nothing for either edition, so the resolution is exactly the word-level three-way merge of the two sides. The base's words (#1404) are the "a tag of the inbox whose run failed" entry in the list at the row's head, the sentence of the failed tag's row opening "A tag whose run at its push did not pass", and the sentence on the latest read of the runs at the tags, with their Korean twins, and the changed ending "or a failed tag, and neither" ("초안이나 실패한 태그가", "둘 다"). This work's words are the stage sentence's list ending "its cost and the limit it used" (Korean "비용, 쓴 한도") and its wrap sentence. `git grep -c` at HEAD finds "its cost and the limit it used" or "비용, 쓴 한도" once in each edition and "The run of package failed, and no draft stands" once in each. `git diff --stat a96009b8e HEAD` shows no file under `docs/` or `apps/`, so HEAD holds the merge's text.

What matched: the merged tree against the frame's `## Rule changes`. A script over the 20 operations of `frame/design.md` counted each `to` in its file at HEAD: each stands once, and each `from` is gone except three that stand once because their `to` extends them, which are the sentence "A stage stands as its name" in both editions of `docs/design.md` and the screenshot paragraph's operation in `docs/design.md`. The merge's brought-in words do not make a `to` stand twice or zero times, so the settle writes into the merged rows what they hold.

What matched: whether `changelog.md` states what HEAD does and the committed shots show. Line 7 now says that the sheet keeps within its width at 1,440 points and scrolls sideways at 1,230 points in every theme as it did before. `gaps.md` states the measurement it rests on (596 and 642 px in 471 px against 577 and 617 px on the base, at `a96009b8e` and at `42fc84549`) and `inspection.md` holds its own probe at 596, 642 and 596 px in 471 px at the least width, so the two measurements agree on the widths of this branch. `apps/desktop/src/main/window-size.ts:17` gives `LEAST_WIDTH` as 1230. No rule of `docs/design.md` or `docs/design.ko.md` mentions the sheet scrolling sideways: `git grep -n -i "sideways" -- docs/design.md docs/design.ko.md` prints one line, 468, on a pane's tab and not on the sheet, which matches `gaps.md`'s sentence that no rule sets the width. Line 9 says the shots of `finished` and `picked` show the column with round 1's "Weekly limit 3%" and the fix pass's empty cell, and that "under 1%", the inspection's line, the gate's empty cell and the sentence under the sums stand below the fold. The round opened four of the twelve shots (`night-watch-dark-finished.png`, `desk-light-picked.png`, `register-dark-picked.png` and `night-watch-light-picked.png`). Each shows the column "Limit used" after "Cost", round 1's cell reading "Weekly limit 3%" (wrapped, or "Weekly" over "limit 3%" in Register), the fix pass's cell empty beside "No cost reported", and round 2's caption row at the foot of `picked`. None shows "under 1%", the inspection's line, the gate's cell or the sentence under the sums. `apps/desktop/test/screenshots-views.ts:44` gives `LIMIT_CELLS` the five cells (round 1 "Weekly limit 3%", the fix pass "", round 2 "Weekly limit under 1%", the gate "", the inspector "Weekly limit 2%"), which matches the scene's rises in `trail/phases/phase-3.md`, so line 9's "a whole percent on round 1 and the inspection, under 1% on round 2" matches. Where `gaps.md` says phase 3 did not make those parts visible, and that a new view would be a decision for the orchestrator, the shots agree.

What matched: the two new paragraphs of `gaps.md` *Not done*. The first states a measurement and a decision to change no code and file the base's overflow, and `git diff --stat 69e4ca016 HEAD -- apps` shows only what the merge brought in, with no commit of the fix pass touching `apps`. Its widths agree with `changelog.md:7`. The second names the part of its range that it did not read, and says why: the hunks of #1404 that the merge brought in. The comparison it describes for the merge is the one this round re-ran above, with the same result. The round found no row of `## Not verified` removed by the diff of `gaps.md` (`git diff 69e4ca016 HEAD -- agentory/threads/1797457423-stage-share-of-usage-window/gaps.md` adds four lines and removes none).

What matched: S12 and its correction row against the shots. S12 of `frame/design.md` now says the finished work item's sheet "holds" the column, round 1's whole percent, "under 1%" and the empty cells in each theme and appearance, and that the shots show the column, round 1's whole percent and the fix pass's empty cell, with the screenshot run's wait in the view `finished` holding the rest, which stand below the fold. That is what the four shots above show, and the wait is `LIMIT_CELLS` above. The correction row in `frame/plan.md` *Judgments of the run* opens with "Which frame statement this corrects: S12 of `frame/design.md` ...", the correction row's words, names the old sentence and its replacement, and the replacement equals S12 as it now stands, so no sentence of the frame stands against the row. The row's "twelve committed shots under `screenshots/`" is true (`ls` lists twelve files, each theme in each appearance and each of the two views).

What matched: the merge seam. The commits after the inspection (`a96009b8e`, `1f0fddead`, `3185157b9`, `18a2ed82c`) change no file under `apps/` of their own: `git diff --stat a96009b8e HEAD` lists four record files, and the merge brought in #1404's code. The resolution of the conflicted row in two documents is the one place the merge changed text of this work, and the word-level comparison above is the check that nothing of either side was dropped or doubled. No seam of `skills/code-review/SKILL.md` *Probes and regression tests* is touched by the three commits since the inspection (they change records only), so no break is owed.

One subject: `apps/desktop/src/renderer/index.html` is the window's page, its markup and its style with no logic, listed in `EXCEPTIONS` of `scripts/file-sizes.mjs`, and the notice names it at 1,971 lines against 1,970 at the merge base for the one rule line round 1 judged; nothing of this round's range touches it.

One subject: `apps/desktop/test/screenshots-views.ts` holds how the screenshot run brings each view to the front and waits for it, and the notice names it at 877 lines against 875 at the merge base for the list of waited cells round 1 judged; nothing of this round's range touches it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line, so no case is a candidate to judge. What comes due is the orchestrator's broad run at HEAD, since the merge `a96009b8e` followed the last broad run recorded at `0cb80306a`, and then the inspector's spawn.

## Nits

| What differs | Location |
|---|---|
| In the shots of `picked` the first line of round 2's cell, "Weekly limit", shows cut at the bottom edge of the window, so "the line that reads 'under 1%' ... stands below the fold" is true of "under 1%" and not of the cell's first words. No reader acting on the sentence would build or merge wrongly. | `agentory/threads/1797457423-stage-share-of-usage-window/changelog.md:9` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the sheet fits at 1,440 points and overflows at 1,230 points in every theme, at the widths `gaps.md` and `changelog.md` give. The round read the crafter's probe and the inspector's, both of which ran the built app, and ran no probe of its own, since the app run is heavy and the claim was measured twice at this branch. | `changelog.md:7`, `gaps.md` *Not done* | the orchestrator, by its broad run and the screenshot run if it wants them again |
| The whole suite, the repository-wide lint and the typecheck at HEAD, after the merge, which no agent runs (contract rule 2). | the broad gate | the orchestrator |

## Probes

| Command | Result |
|---|---|
| word-per-line split of `docs/design.md` and `docs/design.ko.md` at `ee5aeacb0`, `69e4ca016`, `42fc84549` and `a96009b8e`, then `git merge-file -p` over the branch's parent, the base and the base's side, and `diff` against the merge | merge-file exit 0 (no conflict), `diff` printed nothing, in both editions. |
| a script over the operations of `frame/design.md` `## Rule changes`, counting each `from` and `to` in its file at HEAD | 20 operations, each `to` once, each `from` 0 except three that stand once because their `to` extends them. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` | named `apps/desktop/src/renderer/index.html` (1,971 lines) and `apps/desktop/test/screenshots-views.ts` (877 lines), judged above. |
