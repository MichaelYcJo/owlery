# Inspection: 1797981006-the-screenshot-run-ends-with-every-shot

Each run was taken in a clone at the audited commit, in `apps/desktop`, beside other runs. `<scratch>` is the inspector's scratch directory. The clone is removed.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Finding 1 of round 3 is closed by `a2069b76f`: the case reads the limit of counts it writes itself, and its file passes | `trail/rounds/round-3.md:29` | `node scripts/test-in-electron.mjs test/screenshot-command.test.ts`, at the audited commit and with the file of `53d3863d8` in its place | holds: 21 passed; with the earlier file 1 failed, which expected 1,000,000 and received 1,010,000 for each theme |
| The first judged clause for `a2069b76f`: a case fails with the behaviour taken out | `apps/desktop/test/screenshot-command.test.ts:304` | the same file, with the limit of `apps/desktop/test/screenshots.ts` fixed at 188 shots | holds: 1 failed |
| The second judged clause for `a2069b76f`: no format another program reads changes | `a2069b76f` | `git show a2069b76f` | holds: two lines of one test file change |
| The cases of `askedUntilKept` fail on its breaks | `trail/phases/phase-1.md`, the first `agentic mutate` | the same file, with each of three breaks: the first kept answer not taken, a refusal let through, a second new answer let through | holds: 1 failed at each |
| The cases of `drawingCases` fail on a theme's case that also draws `LAST_VIEWS` | `trail/phases/phase-1.md`, the second `agentic mutate` | the same file, with that break | holds: 1 failed |
| The cases of `atRest` fail on its breaks | `trail/phases/phase-2.md`, `agentic mutate` | the same file, with each of five breaks: a paused or finished motion waited for, an endless motion waited for, a scrollbar not waited for, a scrollbar off screen waited for, no frame after the last motion | holds: red at each |
| Three fixes of the rounds are held by a case: a late frame asked for again, the cursor behind the prompt, the wait asked before the capture | `trail/rounds/round-2.md:39`, `trail/rounds/round-2.md:67`, `trail/rounds/round-1.md:116` | the same file, with each of the three taken out | holds: 1 failed at each |
| S6: a name that is no theme's fails the screenshot run before the app starts, and no other run | `trail/phases/phase-1.md` | `OWLERY_SCREENSHOT_THEMES=letter node scripts/test-in-electron.mjs test/screenshots.test.ts`, with `OWLERY_SCREENSHOTS=1` and without it | holds: exit 1 with the sentence that names `letter`, and exit 0 with 3 skipped |
| S5: a failed view skips the later cases, and the files written stay in a folder the run names | `trail/phases/phase-1.md` | `OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch>/shotsA node scripts/test-in-electron.mjs test/screenshots.test.ts`, with `shots` cut to twelve views | holds: Night watch failed, 4 cases skipped by its name, 10 files stay and the folder is named. The failure is the probe's own making: without the view `settle`, the sidebar stood scrolled at the next appearance |
| The views of the kept answer, of issue #1363 and of the release's proposal come in every theme | `frame/questions.md` Q1 | the same command into `<scratch>/shotsB`, with `settle` among the views | holds: the four drawing cases passed with 78 files. The run's last case failed at `apps/desktop/test/screenshots.test.ts:392`, which asks for the call of a view the probe left out; its assertions of size and of no two files alike passed before that |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1209: what makes the adoptions views' wait fail is named from a run, and the wait passes in every run | `apps/desktop/test/screenshots-kept.ts`, `apps/desktop/test/screenshots-adoptions.ts`, `apps/desktop/src/daemon/github-answers.ts:42`, and the probe of `trail/phases/phase-1.md` | holds: a first answer kept almost a minute is let go before the second request. The view now asks again only after a new answer, whose minute then starts |
| #1209: the limit follows the shots asked for, or each theme is a case under a limit of its own | `apps/desktop/test/screenshots.ts#drawingCases`, `apps/desktop/test/screenshots.ts#drawingLimit`, `apps/desktop/test/screenshots.test.ts` | holds: both |
| #1209: all themes end with every shot on a machine with nothing beside it, and each limit names its run, which is no more than half the limit | `frame/questions.md` Q1, the comment of `apps/desktop/test/screenshots.ts#SHOT_MS` | holds, by the orchestrator's run at `e436d3f13`, which was read and not taken again: at most 163.5 s of 1,000 s, and 17.9 s of 150 s |
| #1363: `merge-lapsed` and `merge-hotfix` wait for the seal and the column, `Lapsed` and then `Cleared` again, and the test fails where the shot holds the old seal | `apps/desktop/test/screenshots-views.ts#lapseDrawn`, `apps/desktop/test/screenshots-views.ts#CLEARED_DRAWN` and the two views with their ways back | holds: each wait fails where the seal or the column does not follow. The probe's shot of `merge-lapsed` shows both lapsed |
| #1540, which stays open: both views press the refresh through `pressRefresh` | `apps/desktop/test/screenshots-views.ts`, the way to the front and back of `merge-hotfix` | holds. The issue's second item is not delivered: direct clicks stand in `daemon-restart.test.ts`, `notification-click.test.ts` and `pull-request-comments-view.test.ts` |
| The release note against HEAD | `changelog.md:8` against `apps/desktop/test/screenshots-views.ts:710` | does not hold: the note says that a view that changes git presses the refresh in place of the daemon's next look at git. `merge-lapsed` commits, presses nothing and waits for that look on purpose, as its comment says |
| The sentences the change adds to the documents | `docs/design.md:696` and the same paragraph of `docs/design.ko.md`, against the views | does not hold for one sentence: it says that a view that changes git presses the refresh, except where the refresh would change what the view shows. `apps/desktop/test/screenshots-release.ts#opened` adds a remote and pushes, and the way back of `records` in `apps/desktop/test/screenshots-views.ts` takes a commit back; neither presses, and neither is that exception. The rule holds of a view that waits for the daemon to read its change |
| The rows of `## Removes` | a search of the tree outside `agentory/threads/` for the two requests, the one case with its 300 s, and the pause of 300 ms | holds: none stands |

## Notes

No note.

```aicd
target: a7241f00b against ae42bd716
confirms: round-3#1
Verdict: withheld reason: (1) `changelog.md:8`, written by the crafter, says without exception that a view that changes git presses the refresh button in place of the daemon's next look at git, and `apps/desktop/test/screenshots-views.ts:710`, the view `merge-lapsed`, commits, presses nothing and waits for that look; (2) `docs/design.md:696` and the same paragraph of `docs/design.ko.md` state the rule of every view that changes git with one exception, and `apps/desktop/test/screenshots-release.ts#opened` and the way back of `records` in `apps/desktop/test/screenshots-views.ts` change git, press nothing and are not that exception
```
