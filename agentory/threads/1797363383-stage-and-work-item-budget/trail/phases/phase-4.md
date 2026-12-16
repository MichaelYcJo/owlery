# Phase 4: 1797363383-stage-and-work-item-budget

## What this phase found

**The frame held for this phase, read with its correction rows, with one gap filled.** Each path of `frame/plan.md` *Technical context* that this phase touches stands, and handover H5 was read as stated. The first correction row of `frame/plan.md` *Judgments of the run* has #74 merge first, and the remote-tracking branch of #74 was not read for this phase, so the merge of #74 that the row orders is a later act. The second correction row adds two `change` operations on the opening of `docs/architecture.md` *Agent adapters* and its Korean edition, and this phase wrote both, each `to` as `frame/design.md` states it. Judged against `frame/design.md` *Data & interfaces* and `docs/design.md` *Components and their states*.

**Rule changes written.** The two operations on `docs/architecture.md` *Agent adapters* and `docs/architecture.ko.md` *에이전트 어댑터* (what ends a headless run), the `add` of the row *The budgets of the Settings dialog* and the `change` of the Settings dialog's sentence of what "Save" sends, each in `docs/design.md` *Components and their states* and `docs/design.ko.md` *부분과 그 상태*. The operations of *A pull request that changes the window carries its screenshots* are phase 5's.

**A gap of the frame, filled: the dialog stood taller than the window, and its buttons left it.** With the part of the budgets the Settings dialog is 1,144 px tall in a window 900 px high, where it was about 820 without them (measured by a probe of `scrollHeight` in the built app, which gave the part of the budgets as 324 px). A modal dialog scrolls its own content, so "Save" and "Cancel" came to stand below the window's edge, and nine cases of `test/work-item-form-choice.test.ts`, `test/pane-links.test.ts` and `test/terminal-basics.test.ts` that press them failed with "its middle stands outside the window" in the first wide run. The frame says nothing of the dialog's height. This phase took the buttons' row sticky at the dialog's foot, on the dialog's ground (`#app-settings-form > .row.end` in `apps/desktop/src/renderer/index.html`), so a person reaches "Save" at any scroll and no existing case changes. The choice breaks no other person or program, and it adds a sentence at the end of the Settings dialog's row in `docs/design.md` and `docs/design.ko.md`, which the frame's `to` for that row does not hold. Who reads the result: the proofer, against the sentence added, and the orchestrator, who writes the correction row for the `to` of the row *The Settings dialog*. The other choice was to scroll to the button in each of the failing cases, which leaves a person to scroll for "Save". Judged against `docs/design.md` *Components and their states* and `docs/architecture.md` *Measure before building*.

**A frame line that HEAD contradicts, which this phase does not write: S16 and the operation on *A pull request that changes the window carries its screenshots*.** The operation says the dialog's shot shows "Each work item" with "20.00" in "Dollars". At 1440 by 900 the dialog's first screen ends at the row "Review rounds" of the budgets, so a shot of it as the view `app-settings` opens it shows neither that row nor its fields. Phase 5's scene adds `budgets.json`, and its view has to scroll the dialog (`document.getElementById("app-settings-dialog").scrollTop`) to the budgets before the shot is taken. `frame/design.md` S16 and the operation are phase 5's to build, so this phase named the difference and wrote none of it.

**What was built where the frame left room, and who reads it.** The proofer reads each of these.

- `apps/desktop/src/renderer/view/budgets.ts` holds the rows (`BUDGET_ROWS`, in the order of the stages' rows and the work item last), the head, the placeholder and the sentence under the rows, how a budget shows in a field (`tokensText`, `usdText`), the reading of what a person typed (`readBudgets`) and whether two sets of budgets agree (`sameBudgets`). It reads a value by `tokensOf` and `usdOf` of `apps/desktop/src/shared/budgets.ts` and words a refusal by `budgetRefusal`, so the window and the daemon refuse a value in one sentence. Phase 2's builder named that module as the one to take the words from.
- A token field takes digits, or digits with a comma at each thousand and no other place for one, and shows "400,000". A dollar field takes digits and a point with digits after it, with no "$" typed, since the dialog draws the "$" before the field, and shows two decimals. The number of decimals is `usdOf`'s alone: the regex of the view had held `\d{1,2}`, which `agentic mutate` showed hides behind `usdOf`, so the regex takes `\d+` after the point.
- The columns "Tokens" and "Dollars" are named once above the rows, and each field carries its row's name and its unit as its `aria-label`, so a row stands on one line. `docs/design.md` says a row is "its name, then a field "Tokens" ..., then a field "Dollars"", which the columns and the labels meet.
- A Save sends the budgets only where the fields read to budgets other than those the window holds (`sameBudgets` against `held.budgets`), as one request that replaces every budget (H5), and the daemon's `done` or `error` closes the dialog or stays on its sentence through the same `asked` set as the stages' requests. A `budgets` message that arrives while the dialog is open fills the fields the person did not type in and keeps the others.
- `showBudgets` stands in `apps/desktop/src/renderer/app-settings.ts`, and the window calls it from the `ready` and the `budgets` handlers of `apps/desktop/src/renderer/renderer.ts`, so the three lines of phase 2 that keep `held.budgets` now have a reader.
- The app-layer file is `apps/desktop/test/settings-budgets.test.ts`, with its own start of the built app over a run folder that holds a `budgets.json`. `apps/desktop/test/view-budgets.test.ts` holds the logic cases. The file `apps/desktop/test/screenshots-views.ts` is unchanged: its `app-settings` view still opens the dialog at its top and cancels, and "Cancel" stays in the window.

**Rows of `gaps.md` closed with this phase's case.** The two rows phase 2 gave to phase 4's case (the built daemon script as S1's and S13's entry point, and the window's keeping of `held.budgets`) are closed, each with its run. One row is open for what the run did not reach: the window against a daemon that sends no `budgets`.

**Seen red.** `agentic red` wrote `apps/desktop/src/renderer/app-settings.ts`, `apps/desktop/src/renderer/index.html` and `apps/desktop/src/renderer/renderer.ts` as the commit before the phase holds them and ran the first case of the app-layer file with `--bail 1`; that case failed at its wait for the dialog's rows of budgets, and the file `apps/desktop/src/renderer/view/budgets.ts` and the new case stayed as HEAD holds them. The command ran in `apps/desktop`, since a run from the repository's root starts no app-layer project. The cases of `test/view-budgets.test.ts` fail at their import at the commit before the phase, since the unit did not stand, so each is shown by the mutation claims below.

```
agentic red --from d58c753c3 --tests "node scripts/test-in-electron.mjs test/settings-budgets.test.ts --bail 1" src/renderer/app-settings.ts src/renderer/index.html src/renderer/renderer.ts
agentic red: red (exit 1 with the paths as d58c753c3 holds them, exit 0 at HEAD ade80b88e; 0 of 3 paths did not stand at d58c753c3, and 0 files of HEAD's were taken out; 35.5s)
```

The case of the dialog's buttons was written after the sticky row, and is shown red by the break of that row, the second mutation claim of `apps/desktop/src/renderer/index.html` below.

**Mutation claims.** The first batch broke fifteen units of `apps/desktop/src/renderer/view/budgets.ts`: the comma of a token field, the two decimals of a dollar field, the comma a token text may hold, the comma taken out of the text, the decimals the regex of dollars takes (two ways), the trim, the empty text, the order of tokens and dollars, the value named in a refusal, the work item's place, the usd comparison of `sameBudgets`, the work item's row, the label of a field and the work item's word. One survived: the decimals the regex takes, which `usdOf` holds as well, as phase 2's builder found for the same rule. The regex now leaves the decimals to `usdOf`. The mutant of the order of tokens and dollars timed out at 300 s under the machine's load, with no verdict. The second batch broke the new regex and that order again, and both were red.

```
agentic mutate apps/desktop/src/renderer/view/budgets.ts <fifteen --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/view-budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 15 mutants, 13 red, 1 SURVIVED, 1 with no verdict (1649.0s)
```

```
agentic mutate apps/desktop/src/renderer/view/budgets.ts <two --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/view-budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (255.2s)
```

The ten mutants of `apps/desktop/src/renderer/app-settings.ts` break the refusal before a send, the comparison that decides whether a Save sends, the mark of a field the person typed in, the clearing of those marks at an opening, the `setBudgets` send, the placeholder, the sentence under the rows, the `aria-label`, the `inputMode` and the hiding of the part against a daemon that sends no budgets. Nine were red. The tenth, `budgetsPlace.hidden = false;`, survived, since the built app's daemon always sends `budgets`, and `gaps.md` names it.

```
agentic mutate src/renderer/app-settings.ts <ten --replace pairs> --tests "node scripts/test-in-electron.mjs test/settings-budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (186.5s)
```

**The seams the diff touches** are the window's handlers of `ready` and `budgets` in `apps/desktop/src/renderer/renderer.ts`, the dialog's `setBudgets` send, and the sticky row of the dialog's buttons. The sentence of each break is the line the mutant changed. In `renderer.ts`, `held.budgets = message.budgets ?? null;` became `held.budgets = null;`, the `budgets` handler's `held.budgets = message.budgets;` was taken out, and its `showBudgets();` was taken out; each failed a case of `test/settings-budgets.test.ts`.

```
agentic mutate src/renderer/renderer.ts <three --replace pairs> --tests "node scripts/test-in-electron.mjs test/settings-budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (71.4s)
```

In `apps/desktop/src/renderer/index.html`, `position: sticky;` of `#app-settings-form > .row.end` became `position: static;`, and the case that opens "scrolls the dialog, which stands taller than the window" failed with `expected [ false, false ] to deeply equal [ true, true ]`.

```
agentic mutate src/renderer/index.html --replace '#app-settings-form > .row.end { position: sticky;' '#app-settings-form > .row.end { position: static;' --tests "node scripts/test-in-electron.mjs test/settings-budgets.test.ts -t scrolls.the.dialog --bail 1" --out <scratch>
red: the cases failed against the mutation (exit 1) (38.1s)
```

The `setBudgets` seam between the window and the daemon is the `send` mutant of the batch of `app-settings.ts`, which the case that saves typed values and reads `budgets.json` failed.

**Suites and census.** The *Phase boundary* set is the 61 files that `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed (`src/renderer/app-settings.ts`, `src/renderer/index.html`, `src/renderer/renderer.ts`, `src/renderer/view/budgets.ts`, the two new test files and the four documents), which includes every built-app file, run in one launcher command with `OWLERY_BACKGROUND=1`. The first run failed three files, the cause named above; the second ran after the sticky row.

```
OWLERY_BACKGROUND=1 xargs node scripts/test-in-electron.mjs < <the 61 files> (in apps/desktop)
Test Files  54 passed | 7 skipped (61)
```

The seven skipped files each skip themselves where a variable of their own is not set: `test/editor-measurement.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-session.test.ts`, `test/screenshots.test.ts` and `test/role-session.test.ts`. `test/screenshots.test.ts` ran as the screenshot run below. The new app-layer file ran slowed once with `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settings-budgets.test.ts`: `Tests  5 passed (5)`. `test/file-sizes.test.ts` and `test/citations.test.ts` stand in the 61 and passed. `pnpm run typecheck` in `apps/desktop`: exit 0. The `Fast checks` key of `agentory/config.json` is not declared, so the run it asks for was not taken.

**The screenshot run.** `pnpm --filter @owlery/desktop run screenshots` with `OWLERY_TEST_ALONE=1`, `OWLERY_BACKGROUND=1` and `OWLERY_SCREENSHOT_DIR=<scratch>` at the commit that held the sticky row: `158 screenshots`, `Tests  1 passed (1)`. The views that the phase changes are the dialog's, `app-settings`, in `night-watch` dark and light, and those two shots stand in `agentory/threads/1797363383-stage-and-work-item-budget/screenshots/`. The other views draw nothing of the dialog, and the CSS added is scoped to `#app-settings-budgets`, `#app-settings-budget-rows` and `#app-settings-form`. The first run, before the sticky row, failed at the view's Cancel with "its middle stands outside the window", the same cause as the cases above. Phase 5 adds the scene's budgets and the dialog's scroll to them, as named above.

**The real path.** *Verified by* of phase 4 names the app-layer case as the real path of *Done when* item 1's Settings and of S1 and S2: `apps/desktop/test/settings-budgets.test.ts` starts the built app, whose daemon reads a run folder, and its Settings dialog is the window's own. It ran with a stand-in for the login shell and a Claude Code config folder of its own, as every start of the built app does, so it holds the Settings dialog and the daemon's file, and no agent session.
