# Phase 3: 1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item

## What this phase found

**The frame holds, with the departures below.** It was judged against the tree at `c93906270`, after the correction rows of `frame/plan.md` *Judgments of the run*, and against `trail/phases/phase-2.md`. H1, H2 and H3 stood as phase 2 built them. Phase 2's placeholder entry `checkOutput() {}` in `apps/desktop/src/renderer/renderer.ts` is replaced by the entry that hands the answer to `apps/desktop/src/renderer/check-output.ts`, as phase 2's record asked.

**Departure: the screenshot run's failed check stands on the finished work item while its view is taken, and the scene stores no pull request with a failed check before the app starts.** *Scope* item 7 says the scene holds a work item whose pull request's check failed, and the `add` operation of `frame/design.md` `## Rule changes` on `docs/design.md` *A pull request that changes the window carries its screenshots*, with its `.ko.md` edition, says the run stores that pull request before the app starts. The build follows the view `merge-conflict` instead. The view `check-failed` puts the file `sample-gh.check-failed` in the daemon's run folder, where the stand-in `apps/desktop/test/fixtures/sample-gh/gh` reads the finished work item's check `records` failed at its head and answers the reads of H3. The view then presses the sidebar's refresh, waits for "Show output" and presses it. Its leave takes the file back and refreshes again. The grounds: the stand-in answers every `gh pr view` with the same pull request, so a stored failed check on another work item would need answers by address; and a work item more in the scene changes the sidebar and the inbox of every view, the waits that read them, and the sentence of `docs/design.md` that counts the scene's twenty-two work items, while this phase commits the shots of `check-failed` alone. Judged against `docs/design.md` *A pull request that changes the window carries its screenshots*, whose paragraph on the finished work item states the way `merge-conflict` takes. The operation's `to` no longer states what the run does, and the settle would write it as it stands; the orchestrator reads this.

**Departure: the window no longer raises "Needs you" when a pull request's checks fail; each failed-check event raises its own notification.** `frame/plan.md` row A7 chose one notification for each new event and row A7r rejected keeping the notification of the line's change of state, and `frame/design.md` `## Removes` names neither the removal nor its test pin. Kept both, a failure would raise two notifications. `apps/desktop/src/renderer/view/notifications.ts#pullRequestNotifications` now gives the events' notifications and, after them, the one of a pull request that makes the line finish. The test pins it removed are the assertions of `apps/desktop/test/view-line.test.ts` that a failed pull request raises "Needs you": in the case that opens "notifies of a work item whose pull request makes its line", whose other assertions moved to the pull request whose checks passed, and in the case that opens "notifies of no pull request's result while the work item's inspection is lapsed", whose last assertion moved the same way. A daemon of an earlier build sends no events, so beside it a failed check raises no notification; P11 asks nothing of it. Who reads the result: the proofer of round 1.

**Gap filled: an event's notification is raised whatever gives the line.** P4 says the window raises one notification for each new event, and names no condition. The state's notification is raised only where the pull request gives the line, and that condition would leave a failure unannounced for good where a pane, a chain or a lapsed inspection gave the line at the read that found it. So an event is told whatever gives the line, and, as every other notification of the module, never for a muted work item nor for the work item in front of a focused window. An event of a pull request the window first holds is told too, as the state's notification is at the window's start. Who reads the result: the proofer of round 1.

**Gap filled: `renderer.ts` gains two lines beyond the answer's entry.** *Scope* item 6 says the file gains the answer's entry and nothing else. H2's refusal is an `error`, whose entry of the same table now hands a refusal of the press to `check-output.ts#takeCheckOutputRefusal`, and the docstring of `takeLists` said that the window notifies of each pull request whose checks made the line wait, which this phase made false (contract rule 19). The file stands at 860 lines. Who reads the result: the proofer of round 1.

**Gap filled: `apps/desktop/src/renderer/column.ts` draws the failed check's row.** *Scope* item 6 places the facts in `view/facts.ts` and the request and the answer in `check-output.ts`, and names no file for the drawing. The section's rows were drawn in `column.ts#showPullRequest`, so the row stands there as `column.ts#checkItem`. The rows are now drawn again only where their key, the work item and the rows' facts, differs, since P10 has the person select the text and every `inbox` drew the rows anew. The section's other parts are drawn as before. Who reads the result: the proofer of round 1.

**Decisions on what the window holds and says.** The window holds one read, the last answer or refusal, keyed by the work item, the check's name and the head (`view/facts.ts#CheckOutputRead`), and a later press replaces the request an earlier one waits on, as the gate's output is held (`column.ts#takeGateOutput`). A read stands under its own event's row alone, so a failure of the same check at a new head shows nothing until it is pressed. The note of a cut start is the gate's sentence, "Owlery kept the end of the output alone.", now one constant of `view/facts.ts` for both. The sentence of an `unread` event is "Owlery has not read the output of this check yet.", and a refusal stands in the daemon's words in the same place, in `--ink-muted`. Judged against `frame/design.md` P10 and the row of `## Rule changes` that adds *A failed check's output* to `docs/design.md` *Components and their states*.

**For the reader of the file sizes.** `apps/desktop/test/screenshots-views.ts` stands at 1,000 lines, the limit, after the three lines this phase adds: the import, the view's way to the front and its leave. `frame/design.md` G10 counted 978 lines at `916ed61d`, and #919's merge into the release brought it to 997. The next view added to that file has to move views out first.

**For the orchestrator: the stand-in is no input of the screenshot run.** `apps/desktop/test/fixtures/sample-gh/gh` is not among the paths the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, so a change of the stand-in alone starts no screenshot run. This phase changed only its own path there, `apps/desktop/test/screenshots-check.ts`, as its spawn prompt asked.

The cases seen red against the code before the change, with `agentic red`, run in `apps/desktop`: the case of the events' notifications, and the case whose failed pull request no longer raises "Needs you", each failing at its first changed assertion in the run's output:

```
agentic red --from c93906270 --tests "node scripts/test-in-electron.mjs test/view-line.test.ts -t 'notifies of each check that failed|makes its line finish'" src/renderer/view/notifications.ts src/renderer/view/line.ts
agentic red: red (exit 1 with the paths as c93906270 holds them, exit 0 at HEAD fca9ee3b2; 0 of 2 paths did not stand at c93906270, and 0 files of HEAD's were taken out; 9.0s)
```

The mutation claims of `view/notifications.ts`, under `test/view-line.test.ts`: `newFailures`'s filter, its match by name and by head, `pullRequestNotifications`'s guard on a finished state and on the rows that give the line, its guard on an unchanged state, its read of the earlier pull request, the events' notifications taken out, and the title:

```
agentic mutate src/renderer/view/notifications.ts --replace … (9 pairs) --tests "node scripts/test-in-electron.mjs test/view-line.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-notifications
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (44.0s)
```

`view/line.ts#checkFailedSays` turned to the name alone, under `test/view-line.test.ts`:

```
agentic mutate src/renderer/view/line.ts --replace 'return `Check failed: ${name}`;' 'return name;' --tests "node scripts/test-in-electron.mjs test/view-line.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-line
red: the cases failed against the mutation (exit 1) (9.8s)
```

The mutation claims of `view/facts.ts#checkRowOutput`, a unit the change adds, and its call in `pullRequestFacts`, under `test/view-check-output.test.ts` and `test/view-facts.test.ts`: the guard on a failed check, the `none` and `unread` arms, the match of a read by work item, name and head, the arm of no read, the refusal, the note of a cut start and its sentence, the read passed in, and the row's output:

```
agentic mutate src/renderer/view/facts.ts --replace … (12 pairs) --tests "node scripts/test-in-electron.mjs test/view-check-output.test.ts test/view-facts.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-facts
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (46.0s)
```

The mutation claims of `apps/desktop/src/renderer/check-output.ts`, a unit the change adds, under `test/view-check-output.test.ts`: the draw it is given, the read it gives, the head and the send of a press, the guard on the request in each of the two takes, the cut, the refusal's words, each take's draw and each take's release of the request:

```
agentic mutate src/renderer/check-output.ts --replace … (12 pairs) --tests "node scripts/test-in-electron.mjs test/view-check-output.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-check-output
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (34.8s)
```

The seams of the window broken under the screenshot run, the one case that draws the built app's pull request section with a failed check, its view `check-failed`, which waits for the failure's text under the row and, in its leave, for the daemon's refusal there. In `renderer.ts`, the `checkOutput` entry's call of `check-output.ts#takeCheckOutput` and the `error` entry's call of `check-output.ts#takeCheckOutputRefusal`, each taken out; the first failed at the wait for the text and the second at the wait for the refusal:

```
agentic mutate src/renderer/renderer.ts --replace '    takeCheckOutput(message);' '' --replace '    if (takeCheckOutputRefusal(message.requestId, said)) return;' '' --tests "node scripts/test-in-electron.mjs test/screenshots.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-renderer
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (661.2s)
```

In `column.ts`, `showPullRequest`'s pass of `check-output.ts#checkOutputRead` to `view/facts.ts#pullRequestFacts`, the draw `initColumn` gives `check-output.ts#initCheckOutput`, `checkItem`'s call of `check-output.ts#askCheckOutput` on a press, and `checkItem`'s drawing of the sentence and of the text, each taken out. The command ran with `OWLERY_SCREENSHOTS=1` and `OWLERY_SCREENSHOT_DIR` naming a folder of the scratch directory in its environment, as did the one above:

```
agentic mutate src/renderer/column.ts --replace … (5 pairs) --tests "node scripts/test-in-electron.mjs test/screenshots.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-column
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (834.2s)
```

No mutation ran on the stand-in `apps/desktop/test/fixtures/sample-gh/gh`, a fixture of the screenshot run. Read, not run: where it answers no read of the failure, the event stays `unread` and the view's wait for "Show output" fails, and `test/screenshots.test.ts` checks that each call it noted is a read it lists, `screenshots-check.ts#readsTheFailure` among them.

`<scratch>` is the phase's scratch directory outside the repository.

**The suite commands of the phase**, in `apps/desktop`, over the set of the *Phase boundary* row of the plugin's `skills/verify/SKILL.md` for the plan's last phase: the files `frame/plan.md` phase 3's *Verified by* cell names, `test/view-check-output.test.ts`, the test files that import `view/notifications.ts` or `view/facts.ts` (`test/view-approval-line.test.ts`, `test/view-facts.test.ts`, `test/view-inspection.test.ts`, `test/view-line-state.test.ts`, `test/view-line.test.ts`, `test/view-notifications.test.ts`, `test/view-questions.test.ts`), and the 52 built-app files that `node apps/desktop/scripts/tests-reading.mjs`, run from the repository's top over the 15 paths `git diff --name-only c93906270 fca9ee3b2` names, printed among its 94 files, `test/screenshots.test.ts` among them, which is a file the phase changed. The listing's other files read a changed path, and the broad gate's run reads them. The seven skipped files are the built-app files a variable of their own starts, as phase 2's run skipped them:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 60 files>
 Test Files  53 passed | 7 skipped (60)
```

The phase changed no file of the layer `daemon`, so no file ran under `OWLERY_TEST_SLOW=1`. The project's typecheck, `pnpm run typecheck` in `apps/desktop`, exited 0 at `fca9ee3b2`. `agentory/config.json` declares no `Fast checks` key, so no such command ran.

**The screenshot runs**, from the repository's top at `fca9ee3b2`, each with `OWLERY_TEST_ALONE=1` and `OWLERY_SCREENSHOT_DIR` naming a folder of the scratch directory. A run with `OWLERY_SCREENSHOT_THEMES=all` was stopped before its first shot, since one case draws every shot and `test/screenshots.test.ts` bounds it at 300 s, which 426 shots pass at the rate the runs below drew theirs. A run of one theme beside Night watch draws 284 shots, and three of four such runs met the bound in the last views of the second theme:

```
OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=register OWLERY_SCREENSHOT_DIR=<scratch>/shots-register pnpm --filter @owlery/desktop run screenshots
Error: Test timed out in 300000ms.   (281 files written, exit 1)
OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=desk OWLERY_SCREENSHOT_DIR=<scratch>/shots-desk pnpm --filter @owlery/desktop run screenshots
Error: Test timed out in 300000ms.   (277 files written, exit 1)
OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=register OWLERY_SCREENSHOT_DIR=<scratch>/shots-register-2 pnpm --filter @owlery/desktop run screenshots
 Test Files  1 passed (1)   (284 files written, exit 0)
OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=desk OWLERY_SCREENSHOT_DIR=<scratch>/shots-desk-2 pnpm --filter @owlery/desktop run screenshots
 Test Files  1 failed (1)   (280 files written, exit 1)
```

The work item's `screenshots/` holds the view `check-failed` in Night watch's and Register's dark and light appearances, from the run that passed, and in Desk's dark appearance, from the first Desk run, which wrote that shot before it met the bound. Each of the five was opened and looked at: the finished work item's view with its inspection sheet, and under the pull request section the row of `records` marked failed with "Show output", the text of the failure under it, wrapped in the fixed-width face, and the row of `inspection` passed after it. Desk's light appearance has no shot, as `gaps.md` records. The view changes no other view's shot, and no other shot is committed. The bound is a defect of the run, not of this phase: two themes of the views the run held before this phase, 280 shots, already stood near it.
