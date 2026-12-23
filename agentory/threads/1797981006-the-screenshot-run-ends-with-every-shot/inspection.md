# Inspection: 1797981006-the-screenshot-run-ends-with-every-shot

Each run was taken in a clone at the audited commit, in `apps/desktop`, beside other runs. `<scratch>` is the inspector's scratch directory. The clone is removed.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| `apps/desktop/test/screenshot-command.test.ts` passes at the audited commit, and its case of the limit fails on a limit fixed at 188 shots | `trail/rounds/round-4.md`, `## Confirmations` | `node scripts/test-in-electron.mjs test/screenshot-command.test.ts`, and the same with that break of `apps/desktop/test/screenshots.ts` | holds: 21 passed, and 1 failed with the break |
| The cases of `askedUntilKept` fail on its breaks | `trail/phases/phase-1.md`, the first `agentic mutate` | the same file, with each of three breaks: the first kept answer not taken, a refusal let through, a second new answer let through | holds: 1 failed at each |
| The cases of `drawingCases` fail on a theme's case that also draws `LAST_VIEWS` | `trail/phases/phase-1.md`, the second `agentic mutate` | the same file, with that break | holds: 1 failed |
| The cases of `atRest` fail on its breaks | `trail/phases/phase-2.md`, `agentic mutate` | the same file, with each of five breaks: a paused or finished motion waited for, an endless motion waited for, a scrollbar not waited for, a scrollbar off screen waited for, no frame after the last motion | holds: red at each |
| Three fixes of the rounds are held by a case: a late frame asked for again, the cursor behind the prompt, the wait asked before the capture | `trail/rounds/round-2.md:39`, `trail/rounds/round-2.md:67`, `trail/rounds/round-1.md:116` | the same file, with each of the three taken out | holds: 1 failed at each |
| S6: a name that is no theme's fails the screenshot run before the app starts, and no other run | `trail/phases/phase-1.md` | `OWLERY_SCREENSHOT_THEMES=letter node scripts/test-in-electron.mjs test/screenshots.test.ts`, with `OWLERY_SCREENSHOTS=1` and without it | holds: exit 1 with the sentence that names `letter`, and exit 0 with 3 skipped |
| S5: a failed view skips the later cases, and the files written stay in a folder the run names | `trail/phases/phase-1.md` | `OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_THEMES=register OWLERY_SCREENSHOT_DIR=<scratch>/shotsA node scripts/test-in-electron.mjs test/screenshots.test.ts`, with `shots` cut to fourteen views and the wait of `merge-lapsed` broken so that the sheet's line names another commit | holds: Night watch failed at that wait by its words, the 3 later cases were skipped by its name, and 6 files stay in the folder the run names |
| The views of the kept answer, of issue #1363 and of the release's proposal come in each theme asked for | `frame/questions.md` Q1 | the same command into `<scratch>/shotsB`, with no wait broken | holds: the three drawing cases passed with 56 files. The run's last case failed at `apps/desktop/test/screenshots.test.ts:402`, which asks for the call of the view `check-failed`, which the probe left out; its assertions of size and of no two files alike passed before that |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1209: what makes the adoptions views' wait fail is named from a run, and the wait passes in every run | `apps/desktop/test/screenshots-kept.ts`, `apps/desktop/test/screenshots-adoptions.ts`, `apps/desktop/src/daemon/github-answers.ts:42`, and the probe of `trail/phases/phase-1.md` | holds: a first answer kept almost a minute is let go before the second request. The view now asks again only after a new answer, whose minute then starts |
| #1209: the limit follows the shots asked for, or each theme is a case under a limit of its own | `apps/desktop/test/screenshots.ts#drawingCases`, `apps/desktop/test/screenshots.ts#drawingLimit`, `apps/desktop/test/screenshots.test.ts` | holds: both |
| #1209: all themes end with every shot on a machine with nothing beside it, and each limit names its run, which is no more than half the limit | `frame/questions.md` Q1, the comment of `apps/desktop/test/screenshots.ts#SHOT_MS` | holds, by the orchestrator's run at `e436d3f13`, which was read and not taken again: at most 163.5 s of 1,000 s, and 17.9 s of 150 s |
| #1363: `merge-lapsed` and `merge-hotfix` wait for the seal and the column, `Lapsed` and then `Cleared` again, and the test fails where the shot holds the old seal | `apps/desktop/test/screenshots-views.ts#lapseDrawn`, `apps/desktop/test/screenshots-views.ts#CLEARED_DRAWN` and the two views with their ways back | holds: each wait fails where the seal or the column does not follow, and the run of S5 above failed at the sheet's line |
| #1540, which stays open: both views press the refresh through `pressRefresh` | `apps/desktop/test/screenshots-views.ts`, the way to the front and back of `merge-hotfix` | holds. The issue's second item is not delivered: direct clicks stand in `daemon-restart.test.ts`, `notification-click.test.ts` and `pull-request-comments-view.test.ts` |
| The release note against HEAD | `changelog.md`, its sentence on the refresh among them, against the diff and `apps/desktop/test/screenshots-views.ts:710` | holds: the sentence is of a view that waits for its change in the lists the daemon sends, and it names `merge-lapsed` as the one that still waits for the daemon's next look at git |
| The sentences the change adds to the documents | `docs/design.md:696` and the same paragraph of `docs/design.ko.md`, against each view of the run that changes git | holds: the way back of `records` waits for nothing of its change; `apps/desktop/test/screenshots-release.ts#opened` and `publish-draft` wait for a dialog's own answer and not for the lists; `merge-lapsed` is the exception both editions name. Both editions say the same |
| The rows of `## Removes` | a search of the tree outside `agentory/threads/` for the two requests, the one case with its 300 s, and the pause of 300 ms | holds: none stands |

## Notes

No note.

```aicd
target: a7241f00b against ae42bd716
confirms: round-3#1
Verdict: withheld reason: (1) `changelog.md:8`, written by the crafter, says without exception that a view that changes git presses the refresh button in place of the daemon's next look at git, and `apps/desktop/test/screenshots-views.ts:710`, the view `merge-lapsed`, commits, presses nothing and waits for that look; (2) `docs/design.md:696` and the same paragraph of `docs/design.ko.md` state the rule of every view that changes git with one exception, and `apps/desktop/test/screenshots-release.ts#opened` and the way back of `records` in `apps/desktop/test/screenshots-views.ts` change git, press nothing and are not that exception
```

```aicd
target: 4f956d700 against 5af5945af
Verdict: cleared
```
