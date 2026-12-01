# Closing memo: 1796129244-the-built-app-layer-times-out-with-the-lid-closed

## Not verified

| Item | Who must answer |
|---|---|
| The case of `apps/desktop/test/page-drawing-app.test.ts` with the displays off: phase 1 ran it only with the lid open and the display on. It reads the visibility state the page answers, so it should pass wherever the page draws. | The orchestrator, in phase 2's run on the real path for S1 (`frame/questions.md` Q1), which runs every built-app file with the lid closed and closes this row, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* of the AgenticSeal plugin states |
| The issue's *Done when* 1 and 2 (S1): with the lid closed and the display off, every built-app file passes once a start in the background appends the three switches and holds the block. Phase 2 ran the batch only with the lid open and the display on (S2), and no agent can close the lid. Where the run fails, H1's words in its failures answer Q3, and phase 3 is built. | The orchestrator, who takes `caffeinate -s -i env OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` on AC power with the lid closed and the display off, reads its start and end against `pmset -g log`, answers Q3 and closes this row, as `frame/questions.md` Q1 and `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* of the AgenticSeal plugin state |

## Not done

No case and no mutation run cover the words that phase 1 added to the failures of `comeOnto` in `apps/desktop/test/terminal-pane.ts` and `untilReady` in `apps/desktop/test/launch.ts`. Each passes the page's `evaluate` to `pageDrawing`, which the cases of `page-drawing.test.ts` and `page-drawing-app.test.ts` hold. A case of either wait would hold a pane, or the launch measurement, for 15 s to fail on purpose. So removing either call leaves every case green, and review reads them.

No case holds the two calls phase 2 added to `apps/desktop/src/main/main.ts`: `appendDrawingSwitches(background, app.commandLine)` before the app is ready, and `blockSuspension(background, powerSaveBlocker)` when it is. The cases of `apps/desktop/test/background.test.ts` hold the two functions, and a case of the layer `logic` starts no Electron. No built-app case reads the app's command line or its power assertions. A case that did would read a fact of the machine, not of the page a person sees. So removing either call leaves every case green. Phase 2's probe of `pmset -g assertions` during its batch showed the block live in the built app at `f0c8f37e`, and S1's run reads the result of both calls.
