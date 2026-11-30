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
- `reviewed`: the foot's head says `REVIEWED_LINE` with no drawing and nothing under it, and its commits, which the column holds whole, carry round 1's mark.
- `direct`: the foot's head says `DIRECT_ROUTE_LINE` with no drawing.
- `judged-direct`: the foot's head says `DIRECT_LINE` with no drawing and nothing under it.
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
