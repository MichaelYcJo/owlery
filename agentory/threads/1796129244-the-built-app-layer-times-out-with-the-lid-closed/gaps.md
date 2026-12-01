# Closing memo: 1796129244-the-built-app-layer-times-out-with-the-lid-closed

## Not verified

| Item | Who must answer |
|---|---|
| The case of `apps/desktop/test/page-drawing-app.test.ts` with the displays off: phase 1 ran it only with the lid open and the display on, and the orchestrator's run of 2026-12-02 with the lid closed and the external display on, where it passed. It reads the visibility state the page answers, so it should pass wherever the page draws. | a run with the lid closed and every display off, which stays on #496 as the owner chose on 2026-12-02 ("지금 결과로 기록", `frame/plan.md` *Judgments of the run*) |
| The issue's *Done when* 2 (S1): with the lid closed and the display off, every built-app file passes once a start in the background appends the three switches and holds the block. The orchestrator's run of 2026-12-02 at `0f454817` took the lid closed on AC power with the external display on, and passed (24 files, 258 cases, no sleep line in `pmset -g log` in its span); the display was not off, so S1 is not run and Q3 stays open. | a run with the lid closed and every display off, which stays on #496 as the owner chose on 2026-12-02 ("지금 결과로 기록", `frame/plan.md` *Judgments of the run*); `pr.md` carries `Part of #496` |

## Not done

No case and no mutation run cover the words that phase 1 added to the failures of `comeOnto` in `apps/desktop/test/terminal-pane.ts` and `untilReady` in `apps/desktop/test/launch.ts`. Each passes the page's `evaluate` to `pageDrawing`, which the cases of `page-drawing.test.ts` and `page-drawing-app.test.ts` hold. A case of either wait would hold a pane, or the launch measurement, for 15 s to fail on purpose. So removing either call leaves every case green, and review reads them.

No case holds the two calls phase 2 added to `apps/desktop/src/main/main.ts`: `appendDrawingSwitches(background, app.commandLine)` before the app is ready, and `blockSuspension(background, powerSaveBlocker)` when it is. The cases of `apps/desktop/test/background.test.ts` hold the two functions, and a case of the layer `logic` starts no Electron. No built-app case reads the app's command line or its power assertions. A case that did would read a fact of the machine, not of the page a person sees. So removing either call leaves every case green. Phase 2's probe of `pmset -g assertions` during its batch showed the block live in the built app at `f0c8f37e`, and S1's run reads the result of both calls.
