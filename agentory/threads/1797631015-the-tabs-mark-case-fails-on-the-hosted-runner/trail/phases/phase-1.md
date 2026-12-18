# Phase 1: 1797631015-the-tabs-mark-case-fails-on-the-hosted-runner

## What this phase found

**The choice taken from the `left to the build` row of `frame/plan.md` *Alternatives considered* ("Where the drawing again is made").** The build took the row's first way, in part: `showView` of `apps/desktop/src/renderer/work-item-view.ts` now draws the places' tabs, and fits the strip with `showStrip`, once the place in front has been drawn or let go. The panes' tabs are still drawn where they were, before the places. The row's failure scenario for that way is a strip whose scroll moves with the panes' tabs; since the panes' tabs do not move, that scenario does not arise. The row's premise, that the strip reads nothing the places' drawing changes besides the mark, was confirmed by a search (`executed`): `grep -rlE` over the `.ts` files under `apps/desktop/src` for `showStrip`, the element `tabs` taken by `byId`, `place-tabs`, `tab-strip`, `tabs-more` and `pane-bar` lists `apps/desktop/src/renderer/work-item-view.ts` and `apps/desktop/src/renderer/tab-strip.ts` alone at `9f1f2abf7`, so no drawing of a place reads or writes the strip. The run of `apps/desktop/test/pane-tabs.test.ts` below holds the strip's scroll, "More tabs" and the tabs' widths after the move. The row's other way, a drawing again after each act, was not taken: it draws the view twice for one message, and each later act added inside the Files tab's drawing would have to draw again too. With the places' tabs drawn after the place, any act inside that drawing that changes the mark is drawn at that same drawing. The reader the row names is the round.

**A decision made while writing the code: the mark is written once in a drawing, and the strip is fitted after it.** A first build (`d9e612e5c`, then `70b010fc6`) kept the order and read the mark again after the Files tab's drawing. In that build the strip was fitted before the mark changed, so "More tabs" could be fitted to a width the tab "Files" no longer had, and the first write of the mark was held by no case: by a reading of the code, a break of that first write leaves the page as it was once the drawing ends, since the second write covers it. No mutation run was made of that build. Moving the drawing of the places' tabs, and the fit with it, leaves one write of the mark and one fit after it in each drawing (`9f1f2abf7`). Judged against `frame/plan.md` *Alternatives considered* and `skills/implement/SKILL.md` *Mutation-test every unit that adds behaviour*.

**The letting go of the Files tab's file also comes before the places' tabs now.** Where another place comes in front, `dropFiles` runs before the tab "Files" is drawn. Where the page held an edit of the work item with nothing unsaved, which `dropFiles` lets go, the mark now reads the daemon's lists at that drawing and not at the next one. This is the same reading of the mark as at the next drawing, moved to the act. It is outside the class of `frame/design.md` G9, which lists the acts that take the mark away; no case of the phase reads it.

**The A2 case is part of the U6 case.** `frame/design.md` *User scenarios & acceptance* row A2 asks for a built-app case of "Discard" before another file. The second part of the existing U6 case of `apps/desktop/test/unsaved-edit-kept.test.ts` already reaches that state: the page holds the edit it took back, the person presses another file and then "Discard". The phase added the hold and the read of the mark there, and named U7 in the case's title, as `skills/implement/SKILL.md` *A new test starts from its group* asks. That case holds every send of the page from the press of "Discard" until the mark is read. The press sends only the read of the other file and the letting go (`read`: `apps/desktop/src/renderer/files-view.ts#openFile` and `#askFile`, `apps/desktop/src/renderer/file-edit.ts#dropEdit`). The case also reads that the file's place still says it reads the file, which shows that the read was not answered before the mark was read.

The U7/U13 case, with the tree's read and the letting go held as `frame/design.md` *Scope* item 2 states, was seen red against `99e75651e`, failing at its read of the mark (`test/unsaved-edit-kept.test.ts:471:26`, `"tab": true` received).

```
agentic red --from 99e75651e --timeout 600 --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t 'hands the whole text to the daemon while|marks the tab .Files. after a reload|marks the tab .Files. where another client'" apps/desktop/src/renderer/work-item-view.ts
agentic red: red (exit 1 with the paths as 99e75651e holds them, exit 0 at HEAD 9f1f2abf7; 0 of 1 paths did not stand at 99e75651e, and 0 files of HEAD's were taken out; 8.7s)
```

The U6 case's read of the mark after "Discard" (row A2) was seen red against `99e75651e`, failing at that read (`test/unsaved-edit-kept.test.ts:405:26`, `"tab": true` received).

```
agentic red --from 99e75651e --timeout 600 --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t 'hands the whole text to the daemon while|marks the tab .Files. after a reload|asks before another file opens over the kept edit'" apps/desktop/src/renderer/work-item-view.ts
agentic red: red (exit 1 with the paths as 99e75651e holds them, exit 0 at HEAD 9f1f2abf7; 0 of 1 paths did not stand at 99e75651e, and 0 files of HEAD's were taken out; 9.5s)
```

Each red run takes the two cases before the case it shows, since those cases open the Files tab and leave the daemon keeping no edit. In one run of the whole file against `99e75651e`, the U6 case's failure leaves the page's sends held under the cases after it, the U7/U13 case among them, which then fail at a wait and not at the read of the mark; that run ran out the bound of 300 s of `agentic red` with no verdict. So each case was shown red in a run of its own.

The mutation run broke the two seams the change touches. Mutant 1 put the drawing of the places' tabs back before `showFiles` in `apps/desktop/src/renderer/work-item-view.ts#showView`, and the U6 case of `apps/desktop/test/unsaved-edit-kept.test.ts` ("asks before another file opens over the kept edit") failed at its read of the mark, line 405. Mutant 2 took out the moved call of `apps/desktop/src/renderer/work-item-view.ts#showView` to `showStrip`, and the case of `apps/desktop/test/pane-tabs.test.ts` that opens "keeps the pane's tab in front inside the panes' part of the strip" failed at line 351, "the window never showed the tab of the pane that came in front inside the part". `<scratch>` is this phase's scratch directory outside the repository; `<the three lines>` is the line that calls `showFiles`, the comment under it and the line that draws the places' tabs, and `<the two lines>` is the line that draws the places' tabs and then the line that calls `showFiles`; `<the showStrip line>` is the line that calls `showStrip`.

```
agentic mutate apps/desktop/src/renderer/work-item-view.ts --replace "<the three lines>" "<the two lines>" --replace "<the showStrip line>" "" --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts test/pane-tabs.test.ts --bail=1" --timeout 900 --out <scratch>/mutants-work-item-view
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (66.6s)
```

Rows A3 and A4 of `frame/design.md` *User scenarios & acceptance* are held by the existing U1, U4 and U11 cases of `apps/desktop/test/unsaved-edit-kept.test.ts`, which passed in the runs below.

The phase's runs, at `9f1f2abf7`, in `apps/desktop`, each block holding the command and then the counts it printed with its exit code. The typecheck:

```
pnpm run typecheck
exit 0
```

The test files `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's changed paths (`apps/desktop/src/renderer/work-item-view.ts`, `apps/desktop/test/unsaved-edit-kept.test.ts`, `docs/product.md`, `docs/product.ko.md`), 65 files, in one run. `<files>` stands for those files, each written from `apps/desktop`. Seven files skipped their cases, each gated on a variable of its own that the run did not set: `role-session`, `screenshots`, `pane-session`, `editor-typed`, `editor-measurement`, `launch` and `memory`.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>
Test Files  58 passed | 7 skipped (65); Tests  471 passed | 13 skipped (484); exit 0
```

The changed built-app file, slowed once:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts
Test Files  1 passed (1); Tests  19 passed (19); exit 0
```

`agentory/config.json` declares no `Fast checks` key, so no such run was made.
