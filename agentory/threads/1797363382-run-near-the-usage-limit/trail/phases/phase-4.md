# Phase 4: 1797363382-run-near-the-usage-limit

## What this phase found

**The frame holds as its correction rows correct it.** The newest correction row of `frame/plan.md` *Judgments of the run* gives this phase the operations on `docs/product.md` *Foundation*, the Machine dialog's scrolled view and the held work item's view. *Scope* items 9 and 10 were built as stated, with the departures below. Rows 35, 36 and 37 of *Alternatives considered* were read and taken as the sections below say. `apps/desktop/src/daemon/daemon.ts` stands at 1,000 lines: the phase touches no file under `apps/desktop/src`.

**Each `## Rule changes` operation stands in `docs/`, in both editions.** The operations of `frame/design.md` `## Rule changes` were written as the design states them, but for the three departures below. The `add` of `docs/architecture.md` *Reading usage limits* stands after the bullets that state the values are as of the last call, and before the paragraph that sets out the other way of reading them, with its `check:` line as the design gives it. The operation on the paragraph "A work item's line takes one state by one rule" of `docs/product.md` *Foundation*, and its Korean edition, is the correction row's and is handed back as the exact `from` and `to` below. Judged against `docs/product.md` *Foundation* and `frame/plan.md` *Judgments of the run*, the newest correction row.

```
from: where its chain runs a stage or stands between two, where a pane runs
to: where its chain runs a stage, stands between two or waits for its account's usage limit to reset, where a pane runs
```

```
from: 체인이 단계를 돌리거나 두 단계 사이에 있을 때,
to: 체인이 단계를 돌리거나, 두 단계 사이에 있거나, 계정의 사용 한도가 다시 채워지기를 기다릴 때,
```

**Departure from the `add` of `docs/design.md` *Components and their states*, "The hold on the usage limit": the row has seven cells, and the design's text has eight.** The design's `to` text has four dashes between the form and the ring, and the table's header gives six states after the form, so the written row has three dashes. The Korean edition has the same repair. The orchestrator writes a correction row for the design's text. Judged against the header row of that table in `docs/design.md`.

**Departure from the same row: it also says the part "Accounts with room".** Phase 3 built the list of accounts with room into the dialog, the correction row of the frame took it in, and the design's `to` text of the row does not say it. The row now says, after the sentence that names what the dialog says: where another account's fullest window stands under the share at which runs are held, a part headed "Accounts with room" lists each such account with its window and its share, each with a button "Choose" that closes the dialog and opens the work item's account dialog with that account chosen, and sets nothing by itself. The Korean row says the same. Judged against `docs/design.md` principle 8, which has a form's row state what the window draws, and `trail/phases/phase-3.md`. The orchestrator writes a correction row for the design's text.

**Departure from the `change` of `docs/design.md` *A pull request that changes the window carries its screenshots*: the list of views also names the Machine dialog scrolled to its row.** The correction row gives the phase a view that scrolls the Machine dialog to the row "Hold runs at usage", and the section's list is the list of the views the run draws, which the pull request that adds a view adds it to, in both editions. The list now holds, after the Machine dialog with a ready worktree's setup, "the Machine dialog scrolled to its row "Hold runs at usage"", and in the Korean edition the same. The orchestrator writes the operation as a correction row:

```
from: the Machine dialog with a ready worktree's setup waiting at the place `ready`,
to: the Machine dialog with a ready worktree's setup waiting at the place `ready`, the Machine dialog scrolled to its row "Hold runs at usage",
```

```
from: 준비된 worktree의 셋업이 자리 `ready`에서 기다리는 Machine 대화 상자,
to: 준비된 worktree의 셋업이 자리 `ready`에서 기다리는 Machine 대화 상자, "Hold runs at usage" 행까지 내린 Machine 대화 상자,
```

**The case of *Phases* row 4's real path reads `docs/architecture.md` through `ownPath`, as the cell says.** `docs/architecture.md` stands in `PATH_READERS` of `scripts/suite-reads.mjs`, so the case, in `apps/desktop/test/usage-hold.test.ts`, takes the path with `ownPath`, and the phase added that file among the entry's readers. It holds the sentence of the rule that states the default and the range of the threshold, "The threshold is a share of a window: 90% unless the person sets another in the Machine dialog, from 1% to 100%.", to `USAGE_HOLD_DEFAULT` and `USAGE_HOLD_MOST` of `apps/desktop/src/shared/machine.ts`. It reads the English edition alone: the Korean edition is read by `apps/desktop/test/citations.test.ts` and `scripts/documents-check.mjs` for its twin, and stands in no map of `scripts/suite-reads.mjs`. Judged against `frame/design.md` S15 and `docs/testing.md`.

**The scene's work item for the held view is stored with no pane, on the account the run hands over.** `apps/desktop/test/screenshots-scene.ts` names it `HELD`, stored after `MERGED`, and `apps/desktop/test/screenshots-app.ts` stores it with a chain rested after its first stage, `waits: "usage"`, the sentence `usage-hold.ts#heldSays` gives for the account's 5-hour window at 42%, and `resumesAt` at that window's reset. The run writes `limits.json` with `usageHold: 40`, which that window passes, so the daemon keeps the chain at rest at its start. The account the run hands over holds the parked work item's pane, and the usage panel's view counts the panes of its block, so the held work item starts no pane: a pane of it under that account made the usage view read two. A second account, `Home`, stands in `accounts.json` with a 5-hour window at 30%, under the share, so the dialog of "Start now" lists it. That added row stands in the Accounts dialog and the usage panel too, and the views `accounts`, `accounts-adding` and `accounts-added` name it in the list of accounts they wait for. The default account's share was tried first and rejected: it set the meter at the sidebar's foot in every shot, and it held the chain of the work item that waits for the machine, which runs under that account.

**Every shot of the run differs from a run at the base, so the shots committed are the two views this phase adds and no other.** The run at `9cec7e276` and the run at this phase's last commit were compared file by file: the sidebar lists one more work item in every view, so each of the 158 earlier shots differs. The committed shots are the new views `held` and `machine-hold`, in each theme and each appearance, which the pull request carries. The run that wrote them stood on the views `held` and `machine-hold` alone for the themes `register` and `desk`, since the case that writes every shot of every view holds 300 s, and one theme took 163 s: the full run took the theme `night-watch` with every view, and passed. The shots of the two views of the theme `night-watch` in the committed folder come from the run of two views, which drew the same scene.

**The held work item adds one row to the sidebar, and `HOTFIXED` and `JUDGED_DIRECT` stand under the status line.** The scene's sidebar now lists twenty-three work items, and the press on the rows of the work items last but two stood under the status line. The views `pull-request-hotfix` and `judged-direct` scroll their row into sight before the press, as the view `cleared-again` did. The step that opens the repository's settings scrolls the sidebar's list to its top before it presses the repository's menu. Judged against `apps/desktop/test/screenshots-views.ts` and the run that failed on each press with the sentence "at its middle stands".

**`machine-hold` opens the Machine dialog itself, and does not reuse the view `machine`.** The leave of `machine` turns keeping a worktree ready off (`screenshots-ready.ts#keepNoneReady`), so the second opening of the dialog by `machine` waits for a heavy command that no longer stands. The view `machine-hold` waits for its row's field alone, and its leave scrolls the cancel button into sight and presses it. The views stand in `apps/desktop/test/screenshots-held.ts`, after row 37 of *Alternatives considered*, and `agentory/config.json` `Check inputs` `screenshots` names the file.

**Choices taken from `left to the build` rows of *Alternatives considered*.**

- Row 35: the held view clicks the work item in the sidebar, waits for `#view-usage-hold` and its sentence `#usage-hold-says`, presses `#usage-hold-start`, and waits for `dialog#usage-hold-dialog` with its heading, `#usage-hold-room` and the account `Home` first. The Machine view waits for `#machine-usageHold` at 40 and scrolls `[data-cap="usageHold"]` into sight. Read in `trail/phases/phase-3.md`.
- Row 36: the places outside `docs/` that state which holds a chain rests on were not searched again, since the phase changes no file under `apps/desktop/src`; phase 3's record holds that search.
- Row 37: the steps stand in a new file, `apps/desktop/test/screenshots-held.ts`, since `apps/desktop/test/screenshots-views.ts` grew from 859 to 866 lines with the three small repairs above and stands past `GUIDE` of `scripts/file-sizes.mjs` still, holding the one subject of the views' steps.

**Counts in comments that the new work item made false were rewritten.** The scene's work items stand twenty-three in `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshots-views.ts`, and the list of the files of `apps/desktop/test/screenshot-command.test.ts` and its count hold the two new views in both appearances of each theme.

**Each new or changed case that holds code standing before the phase was seen red** against `9cec7e276`. Each command ran with the paths as typed, `<root>` being the repository's top:

```
<root>$ agentic red --from 9cec7e276 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/usage-hold.test.ts -t 'states the default'" docs/architecture.md
agentic red: red (exit 1 with the paths as 9cec7e276 holds them, exit 0 at HEAD 0aa6634c2; 0 of 1 paths did not stand at 9cec7e276, and 0 files of HEAD's were taken out; 1.8s)
```

```
<root>/apps/desktop$ agentic red --from 9cec7e276 --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts" test/screenshots.ts
agentic red: red (exit 1 with the paths as 9cec7e276 holds them, exit 0 at HEAD 0aa6634c2; 0 of 1 paths did not stand at 9cec7e276, and 0 files of HEAD's were taken out; 1.7s)
```

The first fails on the line that expects the section to contain the sentence of the threshold, the second on the list of the files the run names, 158 against 162.

**No mutation run.** The phase adds no unit of `apps/desktop/src` and touches no seam of it: it writes documents, a case that reads one, and the screenshot run's scene and views, which no daemon, no window and no protocol reads.

**The suite commands.** The files `node apps/desktop/scripts/tests-reading.mjs` names for the phase's paths, apart from the change of `scripts/suite-reads.mjs`, which names the whole suite and is the broad gate's: `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/records-place-config.test.ts`, `test/screenshot-command.test.ts`, `test/screenshots.test.ts` (skipped without `OWLERY_SCREENSHOTS`), `test/tests-reading.test.ts`, `test/themes.test.ts` and `test/usage-hold.test.ts`, with `OWLERY_BACKGROUND=1`, 7 files passed and 1 skipped, 79 cases passed. `pnpm exec tsc --noEmit` in `apps/desktop`, and `node scripts/documents-check.mjs` at the top, passed. The run of the screenshots, `OWLERY_TEST_ALONE=1 pnpm run screenshots` in `apps/desktop`, passed with the 162 shots of the theme `night-watch`. No `Fast checks` key stands in `agentory/config.json`, so none ran.
