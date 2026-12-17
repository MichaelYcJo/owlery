# Closing memo: 1797483330-the-inspection-sheet-scrolls-sideways-at-least-width

## Not verified

| Item | Who must answer |
|---|---|
| closed The screenshot run ended at its case's limit of 300 s under the machine's load, so it exited 1 twice after the change and has no clean exit at HEAD. Its files of the sheet's views stand in `screenshots/`, `register-light-came-back-sheet.png` missing. The run on the real path for the issue's first *Done when* item, the new `app`-layer case, is a different run and passed (executed, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts`, 7 of 7). | The orchestrator took the run again at `da9f60965`, after the base merge, with the register theme (`OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=register pnpm run screenshots`): the run of both themes took 328.6 s on a calm machine and ended at the case's limit again, so it was taken once more with the case's limit raised to 900 s in the worktree alone and restored after the run, uncommitted. It exited 0 in 419.3 s with 336 shots, and the 24 shots of the sheet's views, `register-light-came-back-sheet.png` among them, were committed from it in `711458c18`; the orchestrator read the register light sheet and the night-watch dark view. The case's limit, which a run of two themes now passes on no machine, is #1209's (commented 2026-12-17). |
| Whether the six-column line, with the token counts in each stage's second row, reads as the owner wants in the committed screenshots (`frame/questions.md` Q1, whose default stays in force until answered) | the owner |
| closed The time cell of `apps/desktop/src/renderer/sheet.ts` drawn with no span of its own kept on one line: the mutant that breaks it timed out waiting for the machine's slots and has no verdict | Round 1's finding 1, fixed in `6517a2ff7`: the case's ledger holds a stage of half a minute, and `agentic mutate src/renderer/sheet.ts` replacing the spanned time with `cell.append(time ?? "")`, over `node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t least`, ended red: `under 1 min` broke before `min` in every theme |

## Not done

Nothing the frame asks was left out. Two survivors of the mutation run are equivalent or cost no case: a sixth empty track of the chain's grid (12 points the sheet has room for at its least width) and an `overflow-wrap` on the time cell whose parts are kept on one line already.
