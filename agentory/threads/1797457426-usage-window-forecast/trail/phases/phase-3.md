# Phase 3: 1797457426-usage-window-forecast

## What this phase found

**The frame holds, and phase 3 is built to it as written.** `frame/plan.md` *Judgments of the run*'s correction row moves #1101's merge before this work item's and touches nothing phase 3 builds. G10's account of the scene held at HEAD: `apps/desktop/test/screenshots-app.ts` wrote the handed account's two values and no history. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**The scene's history.** `apps/desktop/test/screenshots-app.ts` writes `history` for the handed account: three values of its 5-hour window at 100, 60 and 20 minutes before the run's clock, at 12%, 27% and 42%, the last being the value in `limits`, with the window's reset 3 hours after the clock. The rate from the first value, 30 points in 80 minutes, reaches 100% about 40 minutes before the reset, so the forecast stands before the reset and the row says it. The view of `apps/desktop/test/screenshots-usage.ts` waits for the text `would reach its limit` in the first window's `.window-says`, as phase 2's record states. The weekly window keeps no history, so its row says nothing of a forecast.

**The operation on the screenshots paragraph is written** in `docs/design.md` and `docs/design.ko.md`, in the paragraph on the scene's account (*A pull request that changes the window carries its screenshots*), each `to` as `frame/design.md` *Rule changes* states it.

**A gap of the shot, for the proofer and the framer of #1100 to read.** In the committed shots the row of the 5-hour window runs to four lines and its name is cut to "5-h..." by the long line beside it ("resets in 2 h 58 min, would reach its limit at 10:49 by the rate since the value at 06:54"). `docs/design.md` *Components and their states* has the row's `says` line sharing its width with the name, so the cut follows from the clause's length at the panel's width. The phase did not change the row, since the frame fixes the words by row 18 and phase 2 closed with them. Whether the row's name should keep its whole word is a finding for the round that reads the shots against *Components and their states*.

**The shots, committed under the work item's `screenshots/`.** `pnpm run screenshots` made every view; the two files of the usage panel, `night-watch-dark-usage.png` and `night-watch-light-usage.png`, are committed. The other views are no shot of this work item, since the scene's change reaches only the panel (the `Check inputs` rule of `CLAUDE.md`, which has a work item commit the shots of the views it changes).

**`seen red` and mutation claims.** The wait the phase adds to the view of `apps/desktop/test/screenshots-usage.ts` was shown red with the scene's history removed, the one guard it names, through `agentic mutate` over the scene's file; its failing line is the wait's own message, "the window never showed the 5-hour window's row of Work saying when it would reach its limit". In the command `<scratch>` is the crafter's scratch folder of this phase.

```
agentic mutate test/screenshots-app.ts --timeout 900 --replace "limits, history }, { id: HOME_ID" "limits }, { id: HOME_ID" --tests "env OWLERY_SCREENSHOT_DIR=<scratch>/mshots pnpm run screenshots" --out "<scratch>/mut"
red: the cases failed against the mutation (exit 1) (328.8s)
```

**The phase's runs, at commit `e306f07c7`,** in `apps/desktop` under the stripped environment. `node apps/desktop/scripts/tests-reading.mjs` over the changed files of the phase listed `apps/desktop/test/citations.test.ts`, `file-sizes.test.ts`, `screenshots.test.ts`, `tests-reading.test.ts` and `themes.test.ts`; `screenshot-command.test.ts` is named by the phase's *Verified by* cell. `screenshots.test.ts` is the run of `pnpm run screenshots`, which wrote all views into a scratch folder and passed (1 test, 222.9 s with 130.3 s waiting for the machine's slots).

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/tests-reading.test.ts test/themes.test.ts test/screenshot-command.test.ts
      Tests  59 passed (59)
OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots
      Tests  1 passed (1)
pnpm run typecheck
(exit 0)
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

**The real path of S15 ran,** and the two committed files were opened and read: the panel's row for the 5-hour window of "Work" says "would reach its limit at 10:49 by the rate since the value at 06:54" in both appearances. They were read against *Components and their states* for the row's parts and against *The voice of the window's words* for the clause only as far as the gap above states; the colours and the track are those of the row as phase 2 left them.

**No `Fast checks` key stands in `agentory/config.json`, so that run was not made.**
