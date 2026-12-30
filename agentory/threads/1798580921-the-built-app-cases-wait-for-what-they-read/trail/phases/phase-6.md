# Phase 6: 1798580921-the-built-app-cases-wait-for-what-they-read

## What this phase found

**A person's own start is as it was.** `apps/desktop/src/main/background.ts#windowPlace` and `#standPastDisplays` give and do nothing for it, and the main process asks the page's throttling off for a background start alone. "asks for no place and keeps the frame in a person's start, and leaves their window where it stands through each change of the displays" of `apps/desktop/test/start-window.test.ts` runs the main process's own file with a stand-in for Electron. The window's options hold no place and no frame, and the window is never moved. So the title's prefix `test:` holds: what changed under `src/` acts only with `OWLERY_BACKGROUND=1`.

**The place** is right of the display that reaches furthest right and below the one that reaches furthest down, 100 points past each. The frame left to the build which display it is reckoned from. A window grows right and down from that corner, so its size does not matter. Past them in both directions, it also stays clear of a display put beside the others later.

**What a window there does, measured before it was built on**, with Electron 45.3.3 alone in an accessory app, on a Mac with displays of 1920 by 1080 at 0, 0 and 1728 by 1117 at 1920, 51. A frameless window of 1440 by 900 was put past the lower right corner, right of, below, and left of and above both. Each stayed where it was put after 1.5 s, after two changes of its size, and after a hide and a show. Its page was visible at 144 to 146 frames a second. No pointer was moved and no display was changed.

- **F11 did not come again in that probe:** a window with a title bar stayed past the displays too, where F11 had macOS move it back. The window has no frame all the same, as the frame decides, and the texts say that macOS may move such a window.
- **An agent's start by hand**, read from macOS's own list of windows: at 3748, 1268 after the change, where the displays end at 3648 and 1168. Before the change it stood at 240, 26, on the main display.

**The page's process started at the lowest priority, which the frame does not name.** Chromium starts the process of an unseen window's page so, and a window past the displays counts as unseen from the start. The app turned throttling off only once the page had loaded. The first start by hand after the change had no daemon after 6 s, and the next took 9.7 s to one, where every start before the change took 0.8 to 1.3 s. The load of the machine was 60 then. Eighteen starts of each form, taken in turns at a load of 15 to 28, from the window made to its page's first load:

| The app | Median, ms | Lowest | Highest |
|---|---|---|---|
| Before this phase | 59 | 54 | 172 |
| Past the displays, throttling off at the load | 110 | 55 | 209 |
| Past the displays, throttling off before the load too | 58 | 54 | 87 |

`apps/desktop/src/main/main.ts` now turns it off before the first load as well, and `start-window.test.ts` holds the order. It is judged against `docs/testing.md`, whose rules want no case slowed by what the harness itself brings.

**The screenshot run draws the same views.** It was taken at the base and after the change, 222 pictures each. 23 pictures are the same byte for byte. The dark inbox was opened from both runs: they differ in the ages of the work items and the ids of the commits, which each run makes anew, and in nothing else. The other 198 that differ were not opened.

**Four cases open a field's menu, two more than the frame names.** macOS opens no such menu for a window past the displays. `apps/desktop/test/menu-in-page.ts` has the page draw it, in the two cases of the frame and in the two of `workflow-edit.test.ts` that already carried the same style inline. Escape through the debugging port now closes the menu, which it could not do with the system's. No case holds that the system's own menu opens.

**Statements the frame's list does not hold, rewritten too:** `docs/design.md` and `docs/design.ko.md` on the screenshot run's window at opacity 0, and `apps/desktop/measurements/memory.md`, whose runs were made with the window on the screen and which now says so.

**`reading` does not run on this pull request, against the *Verified by* cell of phase 6 and S13.** `node scripts/gate.mjs --work-item --head HEAD --branch fix/2060-the-pointer-reaches-no-window-a-test-opens` prints `named`, and `.github/workflows/check.yml` runs the job only where no work item names the branch. So nothing on that pull request shows the window on GitHub's runner. `gaps.md` holds the row.

**What no run showed:** what macOS does with the window as a real display is plugged in, taken out or changed. A run would change the screens of the person at the Mac. The cases tell the main process of made displays, and the app acts on Electron's three display events and on each move of the window.

**Seen red.** Each break was written and restored by `agentic mutate`, one at a time.

- `apps/desktop/src/main/background.ts` with `test/background.test.ts`, nine breaks, among them each edge left out, the frame kept, a person's window placed and moved: `agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (26.5s)`. A first call left three standing, and the cases on a display added beside the others and on a move along one edge came of it.
- `apps/desktop/src/main/main.ts` with `test/background.test.ts` and `test/start-window.test.ts`, eight breaks, the place asked for every start, for none, each display event unheard and the throttling left on among them: `agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (22.9s)`.
- `apps/desktop/src/main/main.ts` with `test/background-window.test.ts`: `agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (46.8s)`. The one that stands is the place left out of the window's options, since showing the window moves it and the app then places it. `start-window.test.ts` turns red on it.
- `apps/desktop/src/renderer/draws.ts` with the hold for an open menu taken out: the case of `held-dialogs.test.ts` turned red with the plan drawn under the open menu. The case of `held-answers.test.ts` passed there, and with the Changes tab's own hold taken out too (`SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (53.8s)`), since either hold alone keeps the answer back. With the unit both are made of broken, `apps/desktop/src/renderer/press.ts#holdMenus`, it is red: the menu closed and the answer was drawn, `expected [ false, false ] to deeply equal [ true, true ]`.
- `apps/desktop/test/menu-in-page.ts` with the page's menu taken out: both cases red at `the window never showed the chooser's menu open` and `the window never showed the menu of the kind of pane open`, which is what the system's menu does past the displays.

**The suites run**, in `apps/desktop` with `OWLERY_BACKGROUND=1`, each but the first at the last commit of the code:

- The nine files of the *Verified by* cell with `background-window`, `workflow-edit`, `page-scale` and `pane-tabs`, before throttling was turned off ahead of the load: `background` and the new `start-window` gave `Tests  27 passed (27)`, and the built-app ones `Tests  137 passed | 3 skipped (140)`.
- The 42 test files that read a changed path and are not of the layer `app`, found by `node apps/desktop/scripts/tests-reading.mjs`, with `layers`, `limits`, `load-rule` and `waits-calls`: `Tests  677 passed (677)`.
- The changed files with `pane-links` and `pointer-notes`, with `OWLERY_TEST_SLOW=1`: `Tests  107 passed (107)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, once: `Tests  687 passed | 22 skipped (709)`. The skipped ones are measurements and runs that a variable of their own starts.
- `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs`: exit 0.

Cases that drive another program:

- `apps/desktop/test/background-window.test.ts` "stands past every display with its page drawn": the read of the place at line 33 stands on the window made and its page there, shown reached by `BuiltApp.start`; the reads after each change of the displays on the window placed again, which the app does within the call that tells it of the change, shown reached by that call's end, at lines 45, 49 and 51; the read at line 59 on the window placed again after its move, shown reached by the call at line 57, within which the app places it again
- `apps/desktop/test/held-answers.test.ts` "keeps the open menu of the tab's source open where an answer arrives": the answers handed over stand on the menu open, shown reached by the wait at line 413; the read of the menu and the tab at line 417 on more than one ask of the hold, which is a span on purpose; Escape on the menu open, shown by that read; the menu given back to the system on the answers drawn, shown reached by the wait at line 420
- `apps/desktop/test/held-dialogs.test.ts` "keeps an open menu of the form open where the plan arrives": the plan handed over stands on the menu open, shown reached by the wait at line 302; the read at line 306 on more than one ask of the hold, which is a span on purpose; Escape on the menu open, shown by that read; the read of the dialog at line 310 on the plan drawn, shown reached by the wait at line 309
- `apps/desktop/test/workflow-edit.test.ts` "keeps an open menu and the press that opened it through a commit of the branch": the press on the menu stands on the file read again, shown reached by the wait at line 640; the menu given back to the system on the choice taken, shown reached by the wait at line 675
- `apps/desktop/test/workflow-edit.test.ts` "keeps an open menu where the daemon refuses a read of the file": the worktree moved away stands on the menu open, shown reached by the wait at line 705; Escape on the refusal's arrival, shown reached by the wait at line 710
- none in `apps/desktop/test/background.test.ts`, `apps/desktop/test/start-window.test.ts`, `apps/desktop/test/display-places.ts`: functions of the main process with stand-ins for a window and for Electron, in the case's own process; none in `apps/desktop/test/menu-in-page.ts`: one style put into the page and taken out, each within its call; none in `apps/desktop/test/built-app.ts`: a comment alone
