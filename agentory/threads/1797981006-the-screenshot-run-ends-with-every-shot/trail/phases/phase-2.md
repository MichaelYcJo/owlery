# Phase 2: 1797981006-the-screenshot-run-ends-with-every-shot

## What this phase found

In the blocks below, `<scratch>` is the builder's scratch directory, and each command without a `cd` ran in `apps/desktop`.

**The strip at the terminal's edge in `pull-request-hotfix` is the terminal's own scrollbar.** The terminal shows it for half a second after it scrolled, as when its view opens, and then fades it out over 0.8 s. In the first probe the scrollbar was whole in the first capture and at 0.85 of its opacity in the second, 300 ms later. Its fade had not begun at the first capture, so no motion of the page ran to be waited for. The build took the wait into `apps/desktop/test/screenshots-rest.ts` and not into that one view, since the cause can meet any view that opens a terminal, so a scrollbar on screen counts there as a motion yet to end. It took up to 1.4 s in a view that met it. The row `left to the build` of `frame/plan.md` *Alternatives considered* names the proofer as its reader.

**The probe of S8.** Each view of Night watch was captured at rest and again 300 ms later, with the finished waits, once at full speed and once with `OWLERY_TEST_SLOW=1`. The pairs that differ, in one appearance or both, differ in a box one pixel wide, which is the caret of a field, or in a box of 7 by 14 pixels, which is the cursor of a terminal:

| View | What differs | At full speed | Slowed |
|---|---|---|---|
| `accounts-adding` | the terminal's cursor | dark, light | dark, light |
| `adoptions` | a caret | dark | dark, light |
| `conversations` | a caret | dark, light | dark |
| `dialog` | a caret | dark, light | dark, light |
| `file-edit` | a caret | light | dark, light |
| `find` | a caret | none | light |
| `issues` | a caret | dark, light | dark, light |
| `issues-found` | a caret | dark | dark, light |
| `pick-asks` | a caret | dark, light | dark, light |
| `pick-remembered` | a caret | dark | dark, light |
| `route` | a caret | light | dark, light |
| `settings` | a caret | none | dark, light |

Every other pair is the same bytes. The probe reads arrivals within 300 ms of the shot, so an answer later than that in both runs would not show. The load beside the runs was 21 to 37 at full speed and 13 to 51 slowed.

**What each view of *Scope* item 4 waits for now**, beside what it waited for before:

- `pick-asks` and `pick-remembered`: the branch the daemon plans for the picked issue's title. The form asks for that plan 150 ms after the pick.
- `rewrite-failed`: the sheet's head, cleared, and its stages.
- `merge-lapsed` and `merge-hotfix`: the lapse in the column, in the sheet's head, and in the sheet's line that names the commit. Their ways back wait for the merge button, the column and the sheet to read cleared again, as issue #1363 asks.
- `came-back-sheet`: the cleared commit in the sheet's head.
- `adoptions-listed`: the inbox behind the dialog counts how far the previewed branch is behind the repository's branch, so a commit there changes the shot once the daemon reads it. The view presses the refresh before the dialog opens.

**Further views of the same cause, found by reading and not by the probe.** Each view that commits to the repository's own branch and then opens a dialog over the inbox has the count of `adoptions-listed` behind it. So `adoptions`, `adoptions-plan`, `adoptions-search`, `adoptions-counted`, `adoptions-mark`, `records` and `settle` press the refresh too, and so do the ways back of `adoptions-mark` and `settle`, whose taken-back commit the view after them would show. This goes past the places *Scope* item 5 lists, and follows its item 4 and the rule on a view that changes git.

**Choices taken:**

- The last comment that stated the pause was the one over the function `rest` of `apps/desktop/test/screenshots.test.ts`. The head of that file now says how a shot is taken.
- `apps/desktop/test/screenshots-views.ts` grew from 930 lines to 945, under its limit of lines.

**Whether a shot costs a third less is not shown by the run.** The machine was loaded: the run of all three themes took about as long as phase 1's, under a higher load. An inference from the probe holds the load apart. The views this phase does not touch took 1.87 times (dark) and 1.48 times (light) what they took in the framer's probe, and the views it touches took 1.62 and 1.23 times. So the touched views, with every added refresh, cost about 0.85 of what they did. With the 300 ms of each shot gone, a theme that took the framer 188 s would take about 133 s, which is 29% less. `gaps.md` leaves the measured figure to the orchestrator's calm run of `frame/questions.md` Q1.

The runs on the real path, the first at `1ec336e1f` and the second at `dd352bd5f`, between which one comment changed:

```
OWLERY_SCREENSHOT_THEMES=all OWLERY_CASE_TIMES=<scratch>/all-times.json OWLERY_SCREENSHOT_DIR=<scratch>/all-shots pnpm run screenshots
582 screenshots in <scratch>/all-shots
```

```
OWLERY_TEST_SLOW=1 OWLERY_CASE_TIMES=<scratch>/slow2-times.json OWLERY_SCREENSHOT_DIR=<scratch>/slow2-shots pnpm run screenshots
194 screenshots in <scratch>/slow2-shots
```

The times those two runs recorded, for `frame/questions.md` Q1 and Q2, while other agents used the machine:

| Case | All three themes, load 36.8 to 16.6 | One slowed theme, load 16.9 to 15.8 | Limit |
|---|---|---|---|
| Night watch | 182.8 s | 468.6 s | 1,000 s |
| Register | 162.1 s | not asked for | 1,000 s |
| Desk | 197.5 s | not asked for | 1,000 s |
| `LAST_VIEWS` | 23.0 s | 22.2 s | 150 s and 90 s |

`frame/questions.md` Q2: the slowed theme took 47% of its limit, so the 5,000 ms stands.

The suite's commands, the first before the comment that `test/citations.test.ts` refused was changed and the second after it:

```
node scripts/test-in-electron.mjs <the files `tests-reading.mjs` lists for the phase's paths, without test/screenshots.test.ts> test/limits.test.ts test/screenshots-folder.test.ts
      Tests  1 failed | 153 passed (154)
node scripts/test-in-electron.mjs test/citations.test.ts test/screenshot-command.test.ts test/file-sizes.test.ts
      Tests  40 passed (40)
```

The new cases of `apps/desktop/test/screenshot-command.test.ts` on a page at rest were seen red on seven breaks of `atRest`: a motion that is paused or finished waited for, a motion that never ends waited for, a terminal's scrollbar not waited for, the scrollbar of a terminal off screen waited for, no frame after the last motion, one frame at the start in place of two, and a bound a thousand times longer.

```
agentic mutate test/screenshots-rest.ts --replace 'motion.playState === "running" && ' '' --replace ' && motion.effect.getComputedTiming().endTime !== Infinity' '' --replace ', ...bars()]' ']' --replace '.filter((bar) => bar.getClientRects().length > 0)' '' --replace 'if (running().length === 0) await frame();' '' --replace '<the two first frames>' '<one frame>' --replace 'if (performance.now() - began >= ' 'if (performance.now() - began >= 1000 * ' --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts" --out <scratch>/mut-rest2
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (32.9s)
```

No case holds the call of `atRest` in `apps/desktop/test/screenshots.test.ts`, since the run draws every shot without it as well. The probe above is what showed the call at work: the first probe, whose `atRest` did not know the scrollbar, gave a pair of `pull-request-hotfix` that differed in 10,192 pixels, and the finished one gives none. A view whose wait never comes fails the run by name, which the first run showed for the plan of the picked issue, where the builder had named another issue's title.
