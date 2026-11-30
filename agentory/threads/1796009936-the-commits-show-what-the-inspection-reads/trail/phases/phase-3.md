# Phase 3: 1796009936-the-commits-show-what-the-inspection-reads

## What this phase found

**The frame holds for *Scope* items 15 and 16.** At `ce9e86f6`, the head the phase began at, the views `reviewed` and `judged-direct` of `test/screenshots.test.ts` waited for `view-inspection-why` to read `REVIEWED_LINE` and `DIRECT_LINE`, as `frame/design.md` *Removes* gives them. `view.ts` exports `DIRECT_ROUTE_LINE`. `untakenSays` gives `REVIEWED_LINE` to the reviewed work item and `DIRECT_LINE` to the judged direct, and `work-item-view.ts#showInspection` writes those words to `view-inspection-head`. The selectors phase 2's record names for the scene's commits stand in `shared.ts#commitTail` and `index.html`. *Scope* item 17, the shots, is the orchestrator's, and this phase took no shot.

**The view `commits` stands after `lapsed` in `test/screenshots.ts#VIEWS`.** It opens the lapsed work item's view through `show.lapsed`, so it does not lean on the view before it, then waits for the marks and scrolls `#view-detail section.commits` until it is the last thing in the right column. The lapsed view scrolls the approval line to the column's end, and the commits stand under that line, so the two shots should differ (read, from the comments of the two views; not run). The run's own case refuses two shots with the same bytes. At `9375ee36` the listing holds 33 views, and its count moves from 192 to 198, with `desk-light-check-move.png` still the last shot. #54's branch at `3319ed90`, as `frame/plan.md` read it, moves the same count and the same last shot, and this phase builds on the count at `ce9e86f6` and leaves the two to be joined where `frame/plan.md` *Overlap with the release* puts it, at the merge of the base after #54.

**The wait of the view `commits` reads each row by its hash and its marks' words.** Round 1's commit says "Round 1". The cleared commit, which the gate's run and the inspection name, says "Gate passed|Cleared", the words joined with bars. The commit that changes `avatars.ts` says "Lapsed it". No other row holds a mark, and `.commit-mark.verdict .mark[data-inspection="lapsed"]` stands. A row is matched where the whole commit starts with the row's `.hash`, so the wait does not rest on git's short name having seven digits. `chain-run.ts#commitInspection` gives the cleared commit alone. It commits the routing, then round 1's record, whose target is the routing's commit, and gives the commit of that record, which the gate's run and the inspection name. So the run reads the commit round 1 read as the cleared commit's parent, `git rev-parse <cleared>^`, into `lapsedRoundAt`. Grounds: `chain-run.ts:673` to `:686` (read).

**The inbox's wait reads the direct line's place by its `aria-label`**, which must equal `DIRECT_ROUTE_LINE`, beside `data-inspection="untaken"`. *Scope* item 15 asks for the place alone. The label is the place's words to a screen reader (`frame/design.md` *Scope* item 4), and a wait on the state alone would also pass a place that says the wrong route.

**A departure from the frame: two descriptions of the direct view gain its foot.** *Scope* item 15 has the view `direct` wait for its head, and *Scope* item 16 names the view `commits` alone. `docs/design.md` and `docs/design.ko.md` *A pull request that changes the window carries its screenshots* said that the direct work item's view "shows its commit and no approval line". The shot now also shows the foot's head. So that sentence now names it, in both editions, and so do the docstring of `test/screenshots.ts#VIEWS` and the head comment of `test/screenshots.test.ts`. Grounds: contract rule 19, which has a change correct the sentences that stand on the fact it moves. The section's first paragraph names the view `commits` in its list, and its paragraph opening **The scene holds a work item whose inspection is cleared and one whose inspection lapsed** says what the commits mark.

**The views whose shots show a part this work changed**, by reading the scene and the renderer's callers (read; no shot was taken):

- `inbox`: the lines of the direct, the reviewed and the judged direct work items draw nothing in the place, and the preview of the view's work item lists its commits with round 1's mark.
- `summary`: its lines end in the place through `summary.ts:74`, which now passes the route's words. Whether a line of a route that takes no inspection stands among them was not read.
- `finished` and `lapsed`: their commits carry the rounds', the gate's and the verdict's marks, and the lapsed work item's carry "Lapsed it". Each shot scrolls the approval line to the column's end, so the commits may stand out of the shot.
- `commits`: the lapsed work item's marked commits.
- `reviewed`: the foot's head says `REVIEWED_LINE` with no drawing and no sentence of the inspection under it, and its commits, which the column holds whole, carry round 1's mark.
- `direct`: the foot's head says `DIRECT_ROUTE_LINE` with no drawing.
- `judged-direct`: the foot's head says `DIRECT_LINE` with no drawing and no sentence of the inspection under it.
- `view` and `parked`: their records hold a round, and the parked one a gate's run, so their commits carry marks. Their shots scroll to the approval line and to the decisions, and whether the commits stand in the shot was not read.
- `inspection-only`: by reading, nothing this work changed. Its route takes an inspection, so its place stays `none`, and its records hold its routing alone, so no commit carries a mark.

**Seen red.** The listing case was changed first, over `ce9e86f6`. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` in `apps/desktop` then failed 1 of 7 cases, "names one file for each view in each appearance of each theme", on `expected [ …(64) ] to deeply equal [ …(66) ]`. The waits of the run were not run, red or green: `gaps.md` *Not verified* names them.

**Mutation.** `agentic mutate test/screenshots.ts` at `9375ee36` ran under `sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts -t "names one file"'`, one command for each pair. It gave 2 red and 0 survived:

- M1: `"commits"` removed from `VIEWS`, red on `expected [ …(64) ] to deeply equal [ …(66) ]`;
- M2: `"commits"` moved after `"reviewed"`, red on `expected [ …(66) ] to deeply equal [ …(66) ]`.

The waits of the run had no mutation run, since this phase starts no screenshot run.

**The phase boundary's runs, at `9375ee36`.** Each command ran under `caffeinate -s -i` and the machine's lock.

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` in `apps/desktop` passed 7 cases and skipped 1, the run itself. The Mac's lid was closed (`ioreg` read `AppleClamshellState` `Yes`). This file starts no app without `OWLERY_SCREENSHOTS`: the layer's global setup builds `dist/`, and its cases read `test/screenshots.ts` alone. #496 is the built app's windows timing out while the display is off, so it does not reach this run.
- `test/themes.test.ts` reads `docs/design.md` and `docs/design.ko.md`, and the *Verified by* cell does not name it. Its command is the layer `logic`'s, `node scripts/test-in-electron.mjs test/themes.test.ts`, and it passed 17 of 17 cases.
- From the repository's top, `node scripts/documents-check.mjs` exited 0 and printed "The documents' leg passed: 8 documents, each with its Korean twin."
- Phase 1's keep command printed nothing and exited 0, so this phase added no line of `\breviewedSays\b`.

**The read of the range corrected one comment.** The note on round 1's commit in `test/screenshots.test.ts`'s scene said that `commitInspection` commits round 1's record "on the routing's commit", which reads as the routing's commit holding the record. `41dccb6b` says that the routing's commit is round 1's target and that the cleared commit holds the record. After it, the listing's cases passed 7 and skipped 1 again, under the same command.

**The typecheck of the changed files alone.** `tsc -p` over a config under the phase's scratch directory exited 0 at `9375ee36` and at `41dccb6b`. The config extends `apps/desktop/tsconfig.json` and lists `src/renderer/renderer.ts`, `test/screenshots.ts` and `test/screenshots.test.ts`. This is no run of the repository's typecheck, which is the broad gate's. The repository configures no linter and no formatter.

## The merge of the release branch

**`e2b4c4a7` merges `origin/release/v0.3.0` at `8fb1e441` into the branch at `aa4a8931`.** The release branch had gained #474, #393 (the route a person changes from a work item's view), #410, #440, #466 and #477 (the daemon's close), and #54 (the chain's `build` stage) since `60b54542`. Seven files conflicted. Each resolution keeps both sides:

- `apps/desktop/src/daemon/daemon.ts`, the docstring of `#workItemOf`: #393's words on what the commits of the owed words and of the route's change wait for, with this work's "the commits its records there name".
- `apps/desktop/src/renderer/shared.ts` and `apps/desktop/src/renderer/view.ts`, the import lines: #393's `routeOwedSays` and #54's `pairKey` and `PairKey`, with this work's `CommitLine`, `untakenSays`, `CommitMark` and `joined`.
- `apps/desktop/test/screenshots.ts`: `VIEWS` holds #54's `build` and #393's `route` and this work's `commits`, and its docstring was merged word by word with `git merge-file` over the text at `60b54542`, with no conflict left.
- `apps/desktop/test/screenshots.test.ts`: the header's list of views, merged the same way, and the listing's count. The merged tree has 35 views in 3 themes and 2 appearances, so the count is 210 and the last shot is `all[209]`, `desk-light-check-move.png`.
- `docs/design.md` and `docs/design.ko.md`: the paragraphs that list the screenshot run's views and its scene, merged word by word over `60b54542` with no conflict left. The scene is #54's seventeen work items.

**Where the two works meet in meaning.** Each decision was judged against `frame/design.md` *Scope* and *What the daemon could do beyond the issue*, and against `docs/design.md` row *A row of a list of records*.

- A build stage's commits get no mark. The records that mark a commit are the round records' `target:`, the gate's run, the inspection's verdict and the lapse (`inspection-sheet-records.ts#commitMarks`). A phase's commit, which #54's build writes into `frame/plan.md`'s Status cell, is the item "The commit each phase closed at" of *What the daemon could do beyond the issue*, filed as #498. The shot of the view `build` shows its three commits with no mark.
- A commit of the person's route change (#393's `ROUTE_CHANGE_SUBJECT`) after a cleared commit writes `routing.md`, which is no closing record. It lapses the inspection by `inspection-state.ts`'s rule, which the merge did not change, and the mark "Lapsed it" names it as the inspection sheet's `lapsedByOf` does. The mark follows the inspection's state and adds no rule of its own.
- `chain.ts#isRecordSubject` tells Owlery's own record commits from a crafter's for a build's phase (`stage-records.ts#phaseCommits`). The lapse reads paths and not subjects, as the pull request check's inspection arm does, so the marks do not read `isRecordSubject`.
- While a route change waits for its commit, #393's `#workItemOf` sends the changed route, and `view.ts#untakenSays` reads that route. A change to "Review only" or "Direct, no records" of a work item that holds no inspection therefore draws the place `untaken` with the new route's words, beside #393's sentence that the change is not in `routing.md` yet.
- #410's close waits for the read of the lists, which reads each branch, and for each read `#readBranchNow` started (`daemon.ts#close`, the line that collects `readingCommits`, `branchReads` and `watching`). `#readBranch` reads the marks inside the same `Promise.all` after the inspection, so the close waits for the marks too, as `frame/plan.md` *Overlap with the release* expected.

**One sentence of the design was false against the shots, and `52100337` corrects it.** `docs/design.md` row *The inspection's place* said that nothing stands under the head of a view's foot when the route takes no inspection. The same row names the note every foot holds, and the shots of `reviewed`, `direct` and `judged-direct` show it under the head. The row now says that no sentence of the inspection stands there. The same commit rewords the matching comment in `test/approval-line.test.ts`, and `docs/design.ko.md` takes the same change. The read of the range found the same claim in `changelog.md`, in the title of the direct route's case in `test/approval-line.test.ts` and in this record's lines on `reviewed` and `judged-direct`, and each now says that no sentence of the inspection stands under the head. After that change `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/approval-line.test.ts` passed 9 again, under the machine's lock with the lid open. The same claim stands in `frame/design.md` *Scope* item 6 and scenario 1, and in `frame/plan.md` *Alternatives considered*, the row "Keep the foot's sentence under the head", which the crafter does not write.

**The runs, in `apps/desktop` at `e2b4c4a7`, each file alone by its layer's command.**

- `pnpm run typecheck` exited 0.
- `node scripts/test-in-electron.mjs test/view.test.ts` (layer `logic`): 695 passed. `test/themes.test.ts`: 17 passed.
- `node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts` (layer `process`): 10 passed. `test/worktrees.test.ts`: 129 passed.
- `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts` (layer `pty`): 118 passed.
- Under the machine's lock, with the lid open (`ioreg` read `AppleClamshellState` `No` before and after) and under `caffeinate -s -i`, after `pnpm run build`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` passed 9, and `test/screenshots.test.ts` passed 8 and skipped 1, the run itself.
- Under the same lock, `OWLERY_SCREENSHOT_THEMES=all OWLERY_BACKGROUND=1 caffeinate -s -i pnpm run screenshots` passed 1 and skipped 8, and wrote 210 shots.
- From the repository's top, `node scripts/documents-check.mjs` exited 0 at `e2b4c4a7` and at `52100337`.

**The shots.** The shots of `commits`, `inbox`, `finished`, `lapsed`, `reviewed`, `inspection-only`, `direct`, `judged-direct` and `build` were opened. In `commits` the preview of "Cache the user avatars" marks `5129df7` "Round 1", `2ba0e31` "Gate passed" with the parted place and "Cleared", and `4d31116` "Lapsed it", in each theme. The view `lapsed` shows the same marks in the facts column, and `reviewed`, `direct` and `judged-direct` show the route's words at the foot's head with no drawing. The eight views `frame/plan.md` phase 3 names stand under `screenshots/`, in each theme and appearance. The shots of `commits` also show a defect of the preview's row, which *The fix pass of the preview's commit row* below fixes.

## The fix pass of the preview's commit row

**The defect, as the merge's shots show it.** In the view `commits`, the inbox's preview of "Cache the user avatars", the row of the commit with "Gate passed" and "Cleared" drew no subject in Night watch, where its age read "less than a minute", and in Register its lines stood over its age.

**The cause has two parts, and the merge's account in `gaps.md` *Not done* named one of them.** It was judged against `frame/design.md` *Scope* items 10, 11 and 15 and against `docs/design.md` row *A row of a list of records*.

- The subject's column was `minmax(0, 1fr)`. A grid gives each `auto` column room up to its widest content before a flexible column gets any. So where the marks, the lines and the age took the whole row, the subject was drawn at no width. That happened in every theme, wherever "less than a minute" stood. The red run below reads the subject at 0 in all six themes and appearances. The lines stood over the age only in Register, so the tail's `min-width: 0` alone cannot explain it.
- `.commit .tail` set `min-width: 0` and did not wrap outside `#view-facts`. So its column could shrink below the marks it holds, and the lines then ran on over the age. That is the overlap in Register, and it is the cause that account gave. The pass replaced that item of *Not done* with "nothing".

**The fix is one rule for the preview and the view, in `apps/desktop/src/renderer/index.html` (`6d63c322`).** `.commit .subject` keeps `min-width: 12ch`, and both grids give the subject `1fr`, whose least width is that minimum. So the subject keeps about a dozen characters and cuts the rest with an ellipsis. `.commit .tail` wraps in every place and drops `min-width: 0`. So its column is never narrower than its widest mark or its lines, each stands whole, and where they do not fit beside the subject they wrap within the column. The rule `#view-facts .commit .tail { flex-wrap: wrap; }` goes, because the base rule now says it. In the view the marks still stand on the row's second line, as *Scope* item 11 gives it. In the preview they still stand after the subject and before the lines, and now wrap there too. *Scope* item 11 says that only the view's marks wrap, and the crafter does not write the frame. `docs/design.md` and `docs/design.ko.md` row *A row of a list of records*, and `changelog.md`, say what the row now draws, in the same commit (contract rule 14).

**The case, `test/approval-line.test.ts`**, whose title opens "draws, on the row of a commit with two marks". It stands in the group whose world builds Gamma's marked commits, after the lapsed case. In the view and in the preview, in each theme and appearance, it reads each commit row with two marks or more. The subject must be drawn at least as wide as its first word in its own face, and no two of the hash, the subject, each mark, the lines and the age may overlap or run past the row, by `getBoundingClientRect()`.

- Red, before the fix, at `6fe97573`'s CSS: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` failed 1 and passed 9. The failing case listed, in the preview, the subject of the cleared commit at 0 wide against a first word of 36 in all six themes and appearances, and "counts over age" in Register dark and light. The view listed nothing.
- Green, after the fix: the same command passed 10.
- `agentic mutate` over `index.html`, with the cases run as `sh -c 'pnpm run build >/dev/null 2>&1 && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts'`: the baseline passed. Mutant 1 removes `min-width: 12ch` from the subject, and mutant 2 removes `flex-wrap: wrap` from the tail. Each went red, 2 of 2. The tool prints only each run's exit, so which lines the mutants failed on was not read.

**The runs, in `apps/desktop`.** Each built-app run took the machine's lock, with the lid open (`ioreg` read `AppleClamshellState` `No`), under `caffeinate -s -i`, after `pnpm run build`.

- `npx tsc --noEmit -p .` exited 0 at `6d63c322`'s tree.
- `node scripts/test-in-electron.mjs test/themes.test.ts` (layer `logic`), the unit file that reads `index.html`: 17 passed. No unit file reads the commit row's markup, which this pass did not change.
- `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm run test:app` at `6d63c322`, since the pass changed what the built app is built from (`docs/testing.md`): 18 files passed and 2 skipped, 283 cases passed and 9 skipped, exit 0. The load read 3.53 before and 3.94 after.
- `OWLERY_SCREENSHOT_THEMES=all OWLERY_BACKGROUND=1 caffeinate -s -i pnpm run screenshots`: 1 passed, 8 skipped, exit 0, and 210 shots under `screenshots/20261130T134414Z/`. The load read 11.43 before the run and 4.90 after it.

**The shots.** The shots of `commits` were opened in each theme and appearance, and `lapsed`, `finished` and `build` in some of them. In `commits` the cleared commit's row now reads "chore: record …" beside "Gate passed", the parted place and "Cleared". The marks wrap within their column, and in Night watch the age wraps to two lines. No part stands over another. The views' facts column draws as before. Every run makes new commits, so each shot of this work item's `screenshots/` differs from the merge's in its hashes and ages. All 48 were replaced from this run, so they show one tree. The hashes `trail/phases/phase-3.md` *The merge of the release branch* names are that run's.
