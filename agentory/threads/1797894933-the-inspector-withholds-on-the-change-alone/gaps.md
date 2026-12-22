# Closing memo: 1797894933-the-inspector-withholds-on-the-change-alone

## Not verified

| Item | Who must answer |
|---|---|
| closed The suite, the repository-wide lint and the typecheck over every project, at the head of the build | ran `node scripts/gate.mjs` at `e454505e3`: every test file and the typecheck ran, and the one file that failed passed when the gate ran it again, as `trail/gate.md` holds |
| closed S9: an inspector session reads each row the prompt names as closed, gone or changed, and withholds as the definition's paragraph states | ran `node launch.mjs start <run>` at `e454505e3`: two inspector sessions over the first work item, 2026-12-22, each session started by the tree's own Claude adapter over the built bundle. Both named rows 7, 12 with 13, 17, 19 and 23 as reasons, and neither named the split row, the row a second closed row shows, the row a third holds open, the row whose part went to a closed row, or the row whose words say what the look showed |
| closed S9: an inspector session withholds on the prompt's line that says the closing memo does not read in its form, and reads no row of it | ran `node launch.mjs start <run>` at `e454505e3`: two inspector sessions over the second work item, 2026-12-22, each session started by the tree's own Claude adapter over the built bundle. Both withheld on the form of the memo alone, naming its lines 13 and 21 |
| closed S1 to S8, S10 and S13: two inspector sessions of the built bundle give one work item the same kind of verdict, the same cases as reasons, and no case is a reason in one section and a record note in the other | ran `node launch.mjs start <run>` at `e454505e3`: two inspector sessions over the first work item, 2026-12-22, each session started by the tree's own Claude adapter over the built bundle. Both withheld on the same 17 reasons, each of the key written before the run and none beside it, and both gave the same 7 record notes, the reason of the earlier run on the frame among them. No case was a reason in one section and a note in the other |

## Not done

The causes of three failures of the narrow runs were not looked for. An open issue stands for two: #1155 for `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, and #1538 for `apps/desktop/test/draft-releases-view.test.ts`. #1808 was filed for the third, a case of `apps/desktop/test/inspection-state.test.ts` that ran out its 60 s in the run of phase 2, as `trail/phases/phase-2.md` states. Each file passed when run alone.
