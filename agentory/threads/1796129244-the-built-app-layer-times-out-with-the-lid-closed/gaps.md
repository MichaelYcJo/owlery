# Closing memo: 1796129244-the-built-app-layer-times-out-with-the-lid-closed

## Not verified

| Item | Who must answer |
|---|---|
| The case of `apps/desktop/test/page-drawing-app.test.ts` with the displays off: phase 1 ran it only with the lid open and the display on. It reads the visibility state the page answers, so it should pass wherever the page draws. | The orchestrator, in phase 2's run on the real path for S1 (`frame/questions.md` Q1), which runs every built-app file with the lid closed and closes this row, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* of the AgenticSeal plugin states |

## Not done

No case and no mutation run cover the words that phase 1 added to the failures of `comeOnto` in `apps/desktop/test/terminal-pane.ts` and `untilReady` in `apps/desktop/test/launch.ts`. Each passes the page's `evaluate` to `pageDrawing`, which the cases of `page-drawing.test.ts` and `page-drawing-app.test.ts` hold. A case of either wait would hold a pane, or the launch measurement, for 15 s to fail on purpose. So removing either call leaves every case green, and review reads them.
