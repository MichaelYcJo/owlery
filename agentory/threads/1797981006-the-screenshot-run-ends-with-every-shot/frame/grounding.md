# Grounding: the screenshot run ends with every shot (#1209)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits*, the paragraph opening **A case waits on a state it can read** | A fixed wait is wrong for a state a case can read, so the pause before each shot goes (*Scope* items 3 and 4). |
| `docs/testing.md` *Waits*, the paragraph opening **Every wait of a test file or a helper goes through** | A case limit past the suite's names in a comment the measured time and the run (H1). |
| `docs/testing.md` *Waits*, the paragraph opening **A limit, a bound or a timeout that encloses steps with bounds of their own** | The limit holds the suite's case limit beside the time of the shots, so one view's wait that runs out names itself before the case ends (H1). |
| `docs/testing.md` *The runs of a work item*, the paragraph opening **A phase that adds or changes a case of the layers** | Each phase takes the file's slowed run, so the limit has to hold it (S4). |
| `docs/aicd.md` *Where a workflow is stored, and how one is shared* | The daemon keeps GitHub's answer for a minute. The product stays as it is (*Scope*, out). |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A test file holds at most 1,000 lines. `apps/desktop/test/screenshots-views.ts` holds 930 (executed: `node scripts/file-sizes-notice.mjs`), so the new judgments stand in modules of their own. |
| `CLAUDE.md` *Framing and research*, the rules on a symptom and on a number set from runs | The frame changes what makes the wait fail and what makes a shot slow, and H1 names the runs and the outside limits. |

## Facts

`<scratch>` is the framer's scratch directory for this work item, outside the repository. Every probe ran on 2026-12-23 from a `git clone --no-local` there, on the owner's Mac with other agents' runs beside it, as `OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` in the clone's `apps/desktop`. The probe's edits added a filter of the views, a log of each part of a shot's time, and a log of each answer of the daemon with whether it was a kept one and how old it was.

**What makes the wait fail**

- F1. The wait fails at `4c779c3ec` with the product unchanged (executed). The probe opened `adoptions-counted` once, then again 59.5 s after GitHub's answer. The daemon's log of the second opening reads: the first request answered from the kept answer, 59,999 ms old; the second request, 229 ms later, answered by a new call and marked as not kept. The view then failed after 30 s with "the window never showed the listing answered from the count the daemon kept".
- F2. The views fail only so. Each view asks twice and expects the second answer to be a kept one. The first request can be answered from an answer an earlier appearance left, which is up to a minute old. Where the minute ends before the second request, GitHub is asked again and the dialog rightly says nothing of a kept answer. The daemon loses and refuses nothing.
- F3. The same happens at `1871eb315`, the commit the issue reports (executed, with the minute shortened to 1.5 s so that a slow machine crosses it often). Two of the 22 openings of `adoptions-counted` failed with the issue's message, and in both the log shows a first answer and a second one that was not kept, 1.7 s and 4.8 s apart. No opening failed where the second request came inside the time. At `4c779c3ec`, 24 openings of each view passed with the minute unchanged and 24 of each with it at 1.5 s, each second request coming inside the time (executed).
- F4. The issue's own figures fit F2. Its failed runs ended with 124 to 189 files. At `1871eb315` a run drew 65 views for each appearance and `adoptions-counted` was the 60th, so 124 files is that view's second appearance and 189 its third (executed: a count of `VIEWS` at that commit). Its passing runs drew 260 files in about 266 s, about 60 s for each appearance with the scene's making taken off. That is an inference from the figures: no run of 2026-12-12 logged the ages.
- F5. The clause "the page loaded anew under the case" in the failure's message is no cause. The scene itself loads the page again once before the first shot (read: `apps/desktop/test/screenshots-app.ts`), and at `4c779c3ec` the message says so.

**Where a shot's time goes, and the limit**

- F6. The run of Night watch drew its 194 shots (97 views in two appearances) in 188 s, 0.97 s a shot, after 26 s for the scene (executed; the machine's load was 13.7 at its start and 7.8 at its end, and the probe's own second capture and check are taken off). Three themes at that rate need about 590 s. Eleven shots of a slowed run, `OWLERY_TEST_SLOW=1`, took 26.6 s, 2.4 s a shot, where the same eleven took 7.6 s at full speed (executed; load 6.3 at the start). At 2.4 s a theme's 188 shots need about 455 s. Runs the issue's comments report give 2.0 s to 2.2 s for a slowed shot and up to 2.0 s for a shot under other suites' load.

| Part of the 188 s | Seconds | Share |
|---|---|---|
| The view's way to the front | 85.7 | 46% |
| The fixed pause of 300 ms | 58.4 | 31% |
| The view's way back, with the file's writing | 30.3 | 16% |
| The capture of the page | 13.0 | 7% |
| The theme's choice and the read of the drawn text | 1.1 | 1% |

- F7. The pause hides late arrivals (executed, in the run of F6). The probe captured each view once its finite motions had ended, which took 11.7 s over all the shots, and again after the pause. The window's one motion lasts 120 ms (`docs/design.md` *Tokens*). 170 of the 194 pairs were the same bytes. Of the other 24, 14 differed only in the blinking caret of a field or the cursor of the terminal, which the pause does not settle either. The remaining 10 differed in what the view shows: `pick-asks`, `pick-remembered` and `rewrite-failed` in both appearances, `merge-lapsed`, `pull-request-hotfix` and `adoptions-listed` in dark, and `came-back-sheet` in light. The early shot of `rewrite-failed` said "Reading the records.", and the early shot of `merge-lapsed` showed the inspection as still cleared, which is what issue #1363 reports of shots taken after the pause.
- F8. Five views spend their time on the daemon's next look at git (executed). `came-back-sheet`, `check-move`, `merge-lapsed`, `way-back` and `merge-hotfix` took 42.4 s of the 188 s. With a press of the refresh button after each change of git, the dark appearance of `check-move`, `way-back`, `came-back-sheet` and of `merge-lapsed`'s way back took 1.7 s, 1.2 s, 1.5 s and 0.4 s, and the four views took 6.1 s in all where they took 18.5 s in the run of F6. Two appearances save about 25 s.
- F9. Views depend on the ones before them (executed). With other views left out, `accounts-adding` left the Accounts dialog open for the next view, and `check-move` could not be pressed after `came-back-sheet` had scrolled the sidebar. In a whole run each has the views it needs.
- F10. With F7's and F8's savings a theme should take about 117 s, 0.6 s a shot, and an appearance about 58 s. That is an estimate from the parts. It puts two appearances of the adoptions views back near the minute of F2, so phase 1 comes first.

Limits outside the repository that bear on the 5,000 ms and on the run:

- GitHub's hosted runner bounds nothing here: `.github/workflows/check.yml` starts no screenshot run (read).
- An agent's shell call in the foreground ends after 600 s. A run of three themes at F6's rate comes close to that and a slowed theme with its scene near 480 s, so an agent takes such a run in the background.
- One run at a time holds the scene's folder on a machine, and a run takes one of the machine's ten slots, or all of them where it measures (`docs/testing.md` *The runs of a work item*).
- GitHub's limits of searches, 30 of repositories and 10 of code a minute, are why the daemon keeps an answer for a minute (read: `apps/desktop/src/daemon/github-answers.ts`). They bound the kept answer and not the limit.

**Structural assumptions**

- F11. The dialog's sentence says when an answer is a kept one, in the same drawing as the answer: `apps/desktop/src/renderer/view/adoptions.ts` for both the search and the count. So the first answer tells a view what it needs.
- F12. `apps/desktop/src/daemon/github-answers.ts` takes its clock as an argument, so a case can move it across the minute.
- F13. Every ordinary view can be drawn theme after theme with `LAST_VIEWS` after them all, as `apps/desktop/test/screenshots.ts` orders them now. The cases keep that order. The app and the scene are made once, before the first case, by the hook `apps/desktop/test/screenshots-app.ts` registers, which has a limit of its own.
- F14. `apps/desktop/test/screenshot-command.test.ts` is a file of the layer `logic` that starts no app and is skipped in the screenshot run itself, so the suite and the broad gate run its cases.
- F15. `agentory/config.json` names each file of the run by its path in `Check inputs` (read).
- F16. The one other case that reads a kept count, in `apps/desktop/test/shared-github-dialog.test.ts`, asks for the first time in an app it started itself, so its first answer is always new and it holds as it stands (read). The search was `grep -rn "GitHub gave this answer at\|GitHub counted these copies at" apps/desktop/test`, a sample by the words of the dialog.
- F17. The build collision is gone: pull request #1630, merged as `7359ee94e`, is titled "fix: each run of the suite builds its app into a folder of its own" (executed: `gh pr list`, `gh issue view 1607`).

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A longer wait for the kept answer, or a third request where the second was not kept | The wait never comes, however long it is: nothing asks the daemon again. A third request passes, but the view still rests on when the minute ends. | It answers the symptom. What makes it fail is that the view asks twice without reading the first answer. |
| The daemon keeps an answer longer, or counts the minute from the last request | The dialog shows GitHub's answer as current past the minute the documents promise. | The product does what it states, and a person's search would grow stale to please a test. |
| A clock of the run's own in the daemon | The shots and the daemon's timers then read different times. | One read of the first answer settles it. |
| One case for all themes under a limit that follows the shots | One theme's failure ends every other theme's shots, and `-t` cannot name one theme. | The issue allows it, but it gives up what a case for each theme gives at the same cost. |
| A fixed limit for each theme's case | The run grew from 65 views to 97 in eleven days. Each new view uses up the limit's room until it fails, which is how the limit of 300 s failed. | The limit has to follow the views. |
| The slowed run of a few views only | A new view's wait is then never seen slowed, which is what the slowed run is for. | The limit of H1 holds the whole slowed run of a theme. |
| Going on with the next theme after a failure, on a page loaded again | Commits the failed view made stay in the scene's repository, so later shots draw them, and each later view may wait 30 s. | A wrong shot costs more than a missing one. |
| The new judgments inside `apps/desktop/test/screenshots-adoptions.ts` and `apps/desktop/test/screenshots.test.ts` | The first imports the app's harness, so a case of the layer `logic` could not call the judgment without it. | A new subject has a module of its own. |
| Two captures in a row that are the same, as the sign of rest | An answer that comes later than the second capture leaves two captures that agree on the wrong picture. The early shot of `pick-asks` lacked such an answer (F7). | It cannot tell rest from a late answer. |
