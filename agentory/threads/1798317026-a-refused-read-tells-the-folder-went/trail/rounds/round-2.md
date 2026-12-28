# Review round 2: 1798317026-a-refused-read-tells-the-folder-went

```aicd
target: 434dabcdf05e2bed3903ce6c0a3871af1a435f8e, fixes b23f05d27..434dabcdf
```

A verifying round. It answers the four closes of round 1 and reviews the fix diff as code, against issues #1225 and #2087. In the paths below `<scratch>` is this round's scratch folder, and each probe file named `test_tmp_*` stood in a clone there and in no commit.

All four closes hold, and the round leaves nothing open.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: round 1's probe, run again in the built app over 24 changed files: the 15 whose lines were refused while the folder was gone are 0 once a list says that it is back, with no press (P1). `apps/desktop/src/renderer/shared.ts#asksAgain` is the one place that decides it. The tree, the open file, a workflow file's draft, the list of changes, a file's lines, a finding's file with its fix, and the sheet's records all ask it, and no second comparison of `handHeld` for a read is left in `apps/desktop/src/renderer`. The two sentences round 1's search printed are gone from `gaps.md` and `changelog.md`.

```aicd
confirms: round-1#2
```
What holds: with the worktree moved between the two gits, `readRecordFile` and `readBackRecords` are both refused with "The worktree … is gone, so Owlery cannot read the records of its stages." (P2), and `apps/desktop/src/renderer/sheet.ts:49` and `:55` ask again (read). Taking `whileStanding` away from a place in the worktree turns the two S3 cases of the sheet red (P7).

```aicd
confirms: round-1#3
```
What holds: a move of the worktree or of any folder above it within one read has the read made a second time, up to four folders above, and so does a link that is pointed elsewhere (P3, P4).

```aicd
confirms: round-1#4
```
What holds: with the permission entry that denies the folder's attributes, the read is answered and no list is sent (P2).

What matched: the change does what the two issues ask. #1225, a refusal has the lists tell it and the window reads again: P1 and P2. #1225, no read answers with what a git said that found no folder: P2 and P3, for the sheet and a folder above, and round 1's runs for the tabs and the draft. #2087, a file's lines and a finding's file are asked for again, by one unit, each with its case: `apps/desktop/test/changes-place.test.ts:476`, `apps/desktop/test/diff-view.test.ts:264`.

What matched: no reader asks in a loop. An ask takes a new note of what holds the work item, so after a refusal that leaves the reason as it was, `asksAgain` answers no until the next change of the reason. While the folder stayed gone for 28 seconds the window sent one ask again for each refused file and then none (P1). Where the reason itself goes on changing, each change gives one ask of what is still refused, and what was read is not asked for.

What matched: no older answer takes the place of a newer one. In the Changes tab `askLines` and `askAgain` put the request they replace in `letGoAsks`; for a finding `askUnread` does so for all three through `letGoWaiting`, and `takeHeld` looks again as a held press ends; on the sheet `askRecord` sets the replaced request to null in `recordAsks`, and the answer to an older `readBackRecords` matches neither request of `backAsked`.

What matched: `placedAt` has nothing read again without need in the folders that change often. A read is made again only where two neighbours in the path both changed. Entries made at every turn in a home folder alone, or in the temporary folder alone, leave the read made once; a new entry in two neighbours at once costs one or two reads more and no refusal (P4). Over 90 seconds and 450 looks at a real worktree, at the temporary folder and at a scratch folder with other sessions at work, no two neighbours changed in the same 200 ms (P5). A folder above whose times the disk refuses gives an empty list, so the read is made once and answered. A network volume was read and not run: it is one more folder of the path.

What matched: where the records stand in the repository's own folder, the sheet's two reads are answered as before, with no list told, and a worktree that comes back while they are read changes neither answer (P6). The refusal and the window decide by the same thing: `HeldTold.saysGone` judges by the reason the lists carried, and `asksAgain` by the reason the page has from those lists. A folder that is gone comes before what runs in the work item in that reason (`apps/desktop/src/daemon/work-item-start.ts:50`), so a chain at work hides no return.

What matched: `changelog.md`, sentence by sentence with its title, against the code. Each says what the tree does. The limits it names are the ones left: a git that fails for another reason, the sheet over a folder that stays gone, and an older daemon.

What matched: the tests protect the seams the fixes touch. Each of the round's four breaks turned red a case that names its behaviour (P7, P8).

`apps/desktop/test/while-standing.test.ts:69` and `:86`, which `case-candidates.mjs --new` pairs by their titles: both stand. With `placedAnew` blind to a move of the worktree itself, `:69` fails and `:86` fails for the link alone; with it blind to a move of a folder above, the first two rows of `:86` fail and `:69` passes (P8).

Cases that drive another program:
- `apps/desktop/test/changes-place.test.ts` "draws the list once the work item's folder came back": the count of the asks before the moves, at line 451, stands on the tab at rest, shown reached by `read` at the end of the case before it and by the wait for "the work item held by nothing"; the count after them, at line 458, on both lists, shown reached by `holds(true)` and `holds(false)`; the refusal's sentence, at line 466, on the refusal drawn, shown reached by the wait for "the refusal in place of the files"; the last reads, at line 472, on the list drawn, shown reached by the wait for "the list drawn after the folder came back" and by `read`.
- `apps/desktop/test/changes-place.test.ts` "reads again the lines of each file that were refused": the move of the folder, at line 484, stands on the asks held back, shown reached by the wait for "the lines of the files near the screen asked for"; the lists given again and the sentence, at lines 489 and 490, on each ask answered and refused with the reason in the page, shown reached by the wait for "the lines refused again once a list said that the folder is gone"; the count at line 495 on the lines drawn, shown reached by the wait for "the lines drawn once the folder is back" and by `read`.
- `apps/desktop/test/diff-view.test.ts` "reads again, once the work item's folder is back and with no press": the press of the finding's place, at line 276, stands on the sheet in front, shown reached by the wait for "the finding's place as a button"; the move of the folder, at line 278, on the reads held back and the others answered, shown reached by the wait at line 277; the sentences and the return, at lines 283 and 284, on each refusal drawn with no read on its way, shown reached by the wait at line 282; the counts and the status line, from line 286, on both halves drawn, shown reached by the wait at line 285.
- `apps/desktop/test/inspection-sheet-view.test.ts` "asks again for its records, and for a record shown under a line": the moves at lines 410 and 411 stand on the refusal drawn, shown reached by the wait for "the refusal in the sheet's place"; the press at line 415 on the sheet drawn, shown reached by the wait for "the sheet once the folder is back"; the move at line 417 on the record's refusal, shown reached by the wait for "the refusal under round 1's line"; the count of the asks on the second refusal given, shown reached by the wait for "the record refused again, as the folder is gone"; the presses at lines 424 and 426 on the record drawn and on it hidden, shown reached by the waits at lines 422 and 425; the look at the record that stood, at line 431, on the lists of both moves, shown reached by `moves`.
- none in `apps/desktop/test/daemon-gone-reads.test.ts`: a daemon in the case's own process, whose answers and lists each read waits for; `apps/desktop/test/while-standing.test.ts`: a unit called in the case's own process

One subject: `apps/desktop/test/workflow-edit.test.ts` holds the reading of a workflow file open in the Files tab; the six lines it grew by are S12's wait for the list of its own commit.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the shots of the window still stand: the fixes change `apps/desktop/src/renderer/`, which `Check inputs` names for `screenshots`, and no record of the work item says that the run was taken. No drawing or style changed in the fix diff as read | `agentory/config.json`, `gaps.md` *Not verified* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| P1: `node scripts/test-in-electron.mjs test/test_tmp_changes.test.ts`, round 1's probe in the built app: 24 changed files, the folder moved away as the tab scrolls, then put back after a second, and again after half a minute; it counts each read the page sends | 1 passed. Away: 15 files refused, 17 reads of lines sent, 2 at most of one file. A few seconds after the return: 0 refused, 122 lines drawn, no read of the list. Away again for 28 s: 14 files refused, 15 reads sent by 7 s and still 15 at 28 s. Back: 0 refused |
| P2: `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, round 1's probes of the sheet, of a folder above, of the refused attributes and of 60 reads at once | 4 passed. Both reads of the sheet refused with the sentence of a worktree that is gone; the folder above: 2 turns and the standing folder's answer; the refused attributes: answered, 0 lists in 4 s; 60 refusals sent 1 list |
| P3: `node scripts/test-in-electron.mjs test/test_tmp_above.test.ts`, one read over a rename away and back of the worktree and of each of the four folders above it | 2 turns for each of the five |
| P4: the same file, with entries made during the read | in a folder two above alone, at every turn: 1 turn; in the temporary folder alone: 1; in two neighbours, at every turn: 3; in two folders that are no neighbours: 1; at the worktree's top with one beside it, once: 2; a link pointed elsewhere: 2; no list told in any |
| P5: `node <scratch>/pairs.mjs <worktree> <a scratch folder>`, the times `placedAt` reads, looked at every 200 ms for 90 s | 0 of 450 looks saw two neighbours change, at each of the three places; single folders changed 1 time and 30 times at two of them; 0.2 ms a look |
| P6: `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, the sheet's two reads with the folder gone and the branch read, then with the folder put back between the two gits of the read | before the branch was read, both refused; after it, the sheet as of the standing folder and the record's text, 0 lists; with the folder back under the read, both answered |
| P7: in a second clone, `daemon-reads.ts#atRecords` with each place read without `whileStanding`: `node scripts/test-in-electron.mjs test/daemon-gone-reads.test.ts`; and `diff-view.ts#takeChangesRefusal` without its `redraw()` for a file's lines: `node scripts/test-in-electron.mjs test/changes-place.test.ts` | the two S3 cases of the sheet fail, 10 pass; the case "reads again the lines of each file that were refused" fails (4 reads asked at a later list, where none may be), with 4 cases after it that found the folder still away, 9 pass |
| P8: in the second clone, `diff-reads.ts#placedAnew` blind to the worktree's own move, then blind to a move above: `node scripts/test-in-electron.mjs test/while-standing.test.ts` | 3 failed and 8 passed, `:69` among the failed; then 2 failed and 9 passed, the first two rows of `:86` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line, the pair judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | one file, `apps/desktop/test/workflow-edit.test.ts`, 854 lines, judged above |
| `git grep -n -E "not asked again\|say so until" -- apps/desktop/src docs <the work item>` and `git grep -n -F "within one read" -- <the same>`, round 1's searches | nothing of this work's outside round 1's record and the sentence of `trail/phases/phase-1.md`, which names its commit |
