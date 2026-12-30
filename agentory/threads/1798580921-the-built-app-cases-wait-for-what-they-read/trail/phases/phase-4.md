# Phase 4: 1798580921-the-built-app-cases-wait-for-what-they-read

## What this phase found

**#2187: the sheet let go of its records while its drawing stayed.** `apps/desktop/src/renderer/sheet.ts` emptied `backAsked.records` as it asked anew, and drew nothing until both answers had come. So the drawing on the screen spoke of records the code no longer held. The sheet now keeps in `standing` what its drawing is made from, and draws from that until the new answers come.

**The other parts of the sheet that a person can press in that moment, read for the same loss:**

| The part | Before | Now |
|---|---|---|
| A finding's place | Opened nothing | Opens the finding as drawn |
| "Hide the record" | Asked for the record again and brought it back with the answers | Hides it, and it stays hidden |
| "Show the record" | Drew nothing until the answers came, so a second press took the first back | Shows it at once, and it stays shown |
| A place of the approval line, whose press marks the sheet | Marked nothing until the answers came | Marks at once |

As this phase was built, the frame's S15 named the first alone. The build repaired the other three with it, since one cause makes all four, and *Scope* item 14 asks for the read.

**What each press decides by, and what the step after it decides by:**

| The press | It decides by | The next step decides by |
|---|---|---|
| A finding's place | The round, the finding and the place's index of the drawing, looked up in `standing.records`, the records of that drawing | `FindingOpening`, a copy of the path, the lines and the commit, which no later answer changes |
| "Show the record" and "Hide the record" | Whether `recordsShown` holds the line's key, which is what the button's words are drawn from | The same map, at the next drawing |
| A place of the approval line | The role of the place | `picked`, over `standing.sheet` |

A record shown before the sheet asked anew goes as the answers come, as it did before, since the branch's head may hold another text. One the person pressed since then stays as the press left it (`outdated`). The fix pass over round 5 took this way out: every record that is open stays, and its text is read again.

**#1614: one wait covered the gate, the inspector's session, its commit and the reading of it.** The stages stand in `apps/desktop/test/chain-stages.ts`. Each waits on what stays once the stage has passed: the gate's line that says "finished", the prompt the stand-in was asked, the inspection's words at the foot, and the chain's sentence. In `new-inspection-view.test.ts` the chain goes on to a pull request that has no `gh`, so its case waits for the inspection read again and not for the chain's rest. The first run showed this: a wait for the rest ran out there.

With the gate and the inspector's session each 20 s longer, the new waits passed and the old ones failed. In `approval-line.test.ts` the split gives no more time that matters, since the daemon's two answers are asked for at once. It says which stage did not come. What kept the mark from the hosted runner in release 0.11.0 is still not named.

**#1636 and #512: an unsaved edit makes the window ask before each other file.** A probe made the first case of `file-edit.test.ts` fail right after it typed. Without the hook's new part, 19 other cases of the file that stood before failed after it. With it, the probe alone failed. That holds for this one case, failed at this one point. The hook did not take away what a case changed in the page itself, so a case that failed while it kept the page's reads still failed the ones after it, until the repair after the inspection of `f88eddd3e` had the page loaded anew.

`apps/desktop/test/unsaved-edits-left.ts` holds the part. It finds the edits in the daemon's run folder and by the mark on the tab "Files", opens another file of the tree, and presses "Discard". The frame left the way to the build. The window's own dialog was taken over the daemon's request, since the page holds the edit too and a request to the daemon leaves the page's copy. A reload of the page was not taken, since it loses what the cases note in the page. The hook does nothing where the app has ended.

**Which files take the hook.** Each file of the layer `app` was read for whether cases share one started app. 25 take it with this phase. The files that start an app for each case, or hold one case for an app, do not. `daemon-files-app.test.ts` reads the daemon's files and presses nothing in a window, so it does not either.

**The readers found by `git grep -l` in `apps/desktop/test`:** for the sheet (`backRecords|readBackRecords|#back\b|Show the record|\.tab\.back`) `held-answers`, `inspection-sheet-view` and `approval-line`, which ran, and `diff-view`, `files-view`, `pane-tabs`, `pull-request-comments-view`, `left-steps`, the screenshots' scenes and the daemon's own files, which the broad gate runs; for the hook, each file that holds `atRestAfterFailure`.

**Seen red.** The runs stand in clones of the scratch folder, with the breaks written by hand so that one turn of the machine takes several, in `apps/desktop` as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files> -t <cases>`.

| Clone | The break | What failed, and what it said |
|---|---|---|
| 1 | `src/renderer/sheet.ts` as it was | Three of the four cases of S15: `the window never showed the finding the sheet drew, in the Changes tab, with the sheet's answers still kept back`, and the same for the record and for the mark |
| 1 | The hook without `letUnsavedEditsGo` | The new case of `file-edit.test.ts`, `expected [ false, true, [ '1.json' ] ] to deeply equal [ false, false, [] ]`, and the new one of `built-app.test.ts` |
| 1 | The view draws no line of the gate | `merge-pull-request-way-back-view`, `open-pull-request-way-back-view` and three cases of `new-inspection-view`: `the window never showed the chain's broad gate finished, in the view's list of the chain` |
| 3 | `standing` not let go for another work item | The case of S15 "opens nothing of another finding": `the window never showed the other work item's sheet, which waits for its answers` |
| 3 | `outdated` not let go as the answers come | `the window never showed round 1's record gone with the sheet drawn anew` |
| 3 | The old waits, with the gate and the session 20 s longer each | The same three files, each at its one wait, such as `the window never showed the inspection cleared again with the chain rested and the control gone` |
| 4 | The view's foot says no sentence of the chain | The same three files at the next stages: `the window never showed the chain at rest with the inspector's word that it cleared, at the view's foot`, and `the window never showed the chain stopped at the inspector's session, with its sentence and the control at the view's foot` |
| 5 | The sheet marks no round | `approval-line.test.ts`: `the window never showed the proofer's round marked on the sheet` |
| 6 | The sheet takes no ledger | `approval-line.test.ts`: `the window never showed the sheet drawn from the records and the ledger, once the daemon answered both` |

Their last lines: clone 1 `Tests  31 failed | 9 passed | 42 skipped (82)`, clone 3 `Tests  5 failed | 5 passed | 16 skipped (26)`, clone 4 `Tests  5 failed | 2 passed | 11 skipped (18)`, clone 5 `Tests  1 failed | 11 passed (12)`, clone 6 `Tests  1 failed | 11 passed (12)`. In clones 1 and 4 the case of `approval-line.test.ts` failed for a cause of its own, since it ran without the case before it that makes its work item, so clones 5 and 6 ran the file whole. Clone 2, which breaks nothing, holds the probe and the longer stages: `Tests  1 failed | 31 passed (32)`, and the one that failed is the probe.

**The suites run**, in `apps/desktop` with `OWLERY_BACKGROUND=1`:

- `held-answers`, `file-edit`, `built-app`, the two of the way back, `new-inspection-view`, `approval-line`, `inspection-sheet-view`, `unsaved-edit-kept` and `workflow-edit`, before the commits: `Tests  1 failed | 128 passed (129)`. The failure is the wait for the chain's rest told above, which the build then changed.
- The same but `built-app`, with `citations`, `file-sizes`, `layers`, `load-rule`, `limits` and `waits-calls`, with `OWLERY_TEST_SLOW=1`, on the tree of the second commit: `Tests  176 passed (176)`.
- `built-app`, `file-edit`, the two of the way back, `new-inspection-view`, `citations`, `file-sizes`, `layers` and `limits`, at the second commit: `Tests  98 passed (98)`.
- `pnpm run screenshots`, on the tree of the second commit: `Tests  3 passed (3)`. Its pictures were not opened: the sheet at rest is drawn by the same code from the same values, and what changed is what it draws while its answers are on their way, which the scenes do not hold.
- `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs` and `node apps/desktop/scripts/limits.mjs`, exit 0.

**What stays as it was, and what it costs a person:**

- A sheet opened for the first time while lists keep moving the work item's records asks again at each of them, and says "Reading the records." until one pair of answers comes with none after its ask. Read from `showBack`. The person waits, and loses no press.
- The sheet that waits shows the older records for that moment, with nothing that says so. Read.

Cases that drive another program:

- `apps/desktop/test/held-answers.test.ts`, its helper `readsAnew`: the lists handed over at line 446 stand on the sheet drawn, shown reached by the wait at line 455 or by the caller's wait; its end stands on both answers kept back, shown reached by the waits of `answerKept` at lines 447 and 448
- `apps/desktop/test/held-answers.test.ts` "opens the finding the person sees": the press at line 469 and that at line 474 stand on the place drawn and the answers kept back, shown reached by the waits of `sheetReadsAnew`
- `apps/desktop/test/held-answers.test.ts` "opens nothing of another finding": the read at line 485 and the press at line 486 stand on the sheet drawn anew, shown reached by the wait at line 484; the read at line 492 on the other work item's sheet, shown reached by the wait at line 491
- `apps/desktop/test/held-answers.test.ts` "shows a stage's record": the answers at lines 501 and 508 stand on the record shown and hidden, shown reached by the waits at lines 500 and 507; the reads at lines 503 and 510 on the page's frames after the answers, shown reached by `FRAMES_PAST`; the lists after line 514 on the record shown, shown reached by that wait
- `apps/desktop/test/held-answers.test.ts` "marks the stages": the press at line 523 stands on the answers kept back, shown reached by the waits of `sheetReadsAnew`
- `apps/desktop/test/file-edit.test.ts` "leaves the next case no unsaved edit": the first call of the hook stands on the dialog open and the edit kept by the daemon, shown reached by the wait for the dialog and by the wait of `typed`; the second on the view left for the inbox, shown reached by its wait
- `apps/desktop/test/unsaved-edits-left.ts` `letUnsavedEditsGo`: the press of the tab "Files" stands on the work item's view, shown reached by the wait at line 63; the press of the row on the tree, shown reached by the wait at line 68; the press of "Discard" on the dialog open, shown reached by the wait at line 72
- `apps/desktop/test/chain-stages.ts`: each wait stands on the stage before it, shown reached by the wait before it
- `apps/desktop/test/merge-pull-request-way-back-view.test.ts` and `apps/desktop/test/open-pull-request-way-back-view.test.ts`: the reads of git after the chain, and the press of "Open pull request", stand on the chain at rest, shown reached by the last wait of `chainClearsAndRests`, and on the section drawn, shown reached by the wait after it
- `apps/desktop/test/new-inspection-view.test.ts`: the reads after the chains stand on the inspection read again or on the control drawn, shown reached by the waits of `chainClears` and `chainStopsAtInspector` and by the wait after the first
- `apps/desktop/test/approval-line.test.ts` "makes each place of the view": the read of the marks stands on the round marked, shown reached by the third of the waits after the press
- `apps/desktop/test/built-app.test.ts` "ends inside its own limit over an unsaved edit": none in its case, which drives a stand-in on a clock it moves
- none in the other files changed, which take the hook's line alone
