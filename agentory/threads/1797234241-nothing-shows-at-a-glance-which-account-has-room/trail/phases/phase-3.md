# Phase 3: 1797234241-nothing-shows-at-a-glance-which-account-has-room

## What this phase found

### The frame holds

The frame was read against the tree at `d0e424215` before the build, with the correction row of `frame/plan.md` *Judgments of the run* first: no phase writes an operation of `frame/design.md` `## Rule changes` into `docs/`. *Scope* item 7, the dialog's part of `## Removes` and S13 hold as stated. `trail/phases/phase-2.md` *What phase 3 needs* stood as it says: `apps/desktop/src/renderer/view/accounts.ts#accountRows` filled `usage`, `refreshed` and `offersRefresh`, and `apps/desktop/src/renderer/accounts.ts#showAccounts` drew them with `REFRESH_SAYS`.

### `## Rule changes`, and the edits of `docs/`

The change makes two sentences of `docs/design.md` *Components and their states* false, and their Korean editions: the row of an account's name, which says the dialog's row holds its usage, its last refresh and the sentence on what a refresh spends, and the sentence that "Refresh usage" is a button of that row. Each is the `from:` text of a `change` or a `remove` operation of `frame/design.md` `## Rule changes`, so the settle writes it, by the correction row. A search of `docs/` for "Refresh usage", "Accounts dialog" and the dialog's usage found no other sentence the change makes false: `docs/architecture.md` *Reading usage limits* says that no opening of a dialog starts a refresh, which still holds.

### Decisions

- **The cases that held the dialog's usage lines moved to `apps/desktop/test/view-usage.test.ts`, worded for the panel, and none was dropped**, as the fourth row of `frame/design.md` `## Removes` asks. What the panel's cases did not already hold went into them: the window names Owlery knows and one it does not, a window with no name, the statuses `ok` and `reached` said in words, the three ends of a refresh with their cost, a daemon that says nothing of refreshing usage, and a headless session that finished. The limit sentence of the dialog, `limitWords`, left with the dialog. Judged against `frame/design.md` `## Removes` and S3, S4 and S8.
- **`windowWords`, `statusWords`, `refreshWords` and `offersRefresh` of `apps/desktop/src/renderer/view/usage.ts` are no longer exported.** Only the panel's own module reads them now, and the module's opening comment, which said the Accounts dialog read them from there, says they are the module's alone. `headlessRuns` stays exported, since `view/accounts.ts#lineAccount` reads it. Judged against `skills/core/SKILL.md` *A fact has one source*.
- **`accountRows` takes the window's clock alone.** The panes and the headless sessions it took were read only for `offersRefresh`, so they left with it, and `showAccounts` no longer reads them.
- **The case of `apps/desktop/test/theme-controls.test.ts` that S13 names starts the app on a run folder whose `accounts.json` gives System default one limit value.** An account that holds no value draws no usage line in the old dialog either, so without a value the case could not fail on a usage line drawn again. The case reads System default's row whole as its name and its folder, and the added account's row with no "Refresh usage" and no sentence on what a refresh spends. The case of a row's layout now reads five buttons.
- **The comments of `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots.test.ts` that said the account's row in the Accounts dialog offers no refresh were re-pointed to the usage panel in this phase**, not in phase 4, where *Scope* item 8 places them. This phase's change is the one that makes them false, and contract rule 19 asks the commit that makes a sentence false to rewrite it.

### A case shown red, and the mutation claims

The case of `apps/desktop/test/view-accounts.test.ts` opening "lists the rows of the Accounts dialog in the daemon's order" holds code that stood before the change, so it was shown red with `agentic red` against `d0e424215`, where each row still carried `usage`, `refreshed` and `offersRefresh`:

```
agentic red --from d0e424215 --tests "node scripts/test-in-electron.mjs test/view-accounts.test.ts" src/renderer/view/accounts.ts src/renderer/view/usage.ts
agentic red: red (exit 1 with the paths as d0e424215 holds them, exit 0 at HEAD 220ae8403; 0 of 2 paths did not stand at d0e424215, and 0 files of HEAD's were taken out; 2.0s)
```

The two cases of `apps/desktop/test/theme-controls.test.ts` that S13 changed, the one opening "adds an account at one press of Add an account" and the one opening "gives the record of an account's row the row's whole width", were shown red the same way, each failing on the row's list that still held "Refresh usage":

```
agentic red --from d0e424215 --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/theme-controls.test.ts" src/renderer/accounts.ts src/renderer/view/accounts.ts src/renderer/view/usage.ts src/renderer/index.html
agentic red: red (exit 1 with the paths as d0e424215 holds them, exit 0 at HEAD 220ae8403; 0 of 4 paths did not stand at d0e424215, and 0 files of HEAD's were taken out; 8.4s)
```

The assertions that moved into `apps/desktop/test/view-usage.test.ts` hold units of `apps/desktop/src/renderer/view/usage.ts` that stood before the change and that it does not change, so `agentic red` cannot show them red. They were seen red by a break of each unit they hold: `windowWords`'s Opus name, its name of a window Owlery does not know and of a window with no name, `statusWords`'s `ok` and `reached`, `refreshWords`'s converted cost, its reported no cost, its failure and its nothing handed over, `offersRefresh`'s reading of an absent `refreshesUsage`, and `headlessRuns`'s finished session. Each mutant's file was read: the first five failed on the new lines of the case opening "draws no share where an account handed over no value", mutants 6 to 10 on the new lines of the case opening "offers \"Refresh usage\" in an account's block", and mutant 11 on the case opening "counts under each account its live panes", which already held a finished session.

```
agentic mutate src/renderer/view/usage.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-usage.test.ts --bail=1" --out "<scratch>/mutants-usage" --replace ... (11 pairs)
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (9.7s)
```

The change removes behaviour a case held, the dialog's usage lines and its "Refresh usage", so the seam is that removal, and its break puts each back in `apps/desktop/src/renderer/accounts.ts#showAccounts`. Mutant 1 draws again a line for each limit value of a row, and failed on System default's row in the case of `apps/desktop/test/theme-controls.test.ts` opening "adds an account at one press of Add an account", the row that the run folder gives a value. Mutant 2 draws "Refresh usage" again on each row, and failed on the added account's row in the same case:

```
agentic mutate src/renderer/accounts.ts --timeout 600 --cwd <root>/apps/desktop --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/theme-controls.test.ts --bail=1" --out "<scratch>/mutants-seam-accounts" --replace ... (2 pairs)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.9s)
```

`<scratch>` is the crafter's scratch directory of this phase, outside the repository.

### The suite commands

The phase's set is each file that `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only d0e424215 220ae8403)` printed, 60 files, `apps/desktop/test/view-accounts.test.ts`, `apps/desktop/test/view-usage.test.ts`, `apps/desktop/test/theme-controls.test.ts`, `apps/desktop/test/citations.test.ts` and `apps/desktop/test/file-sizes.test.ts` among them. The 7 files of the layer `logic` ran under `node scripts/test-in-electron.mjs <files>` in `apps/desktop`, and the 53 built-app files under `OWLERY_BACKGROUND=1 pnpm run test:app`, which runs every built-app file.

The runs at `220ae8403` and the last summary line each printed, in `apps/desktop`:

- `xargs node scripts/test-in-electron.mjs < <scratch>/nonapp.txt`, the 7 files, exit 0: `Test Files  7 passed (7)`.
- `pnpm run typecheck`, exit 0.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/theme-controls.test.ts`, the built-app file whose cases the phase changed, run slowed as `docs/testing.md` *The runs of a work item* asks, exit 0: `Test Files  1 passed (1)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, exit 1: `Test Files  1 failed | 45 passed | 7 skipped (53)`. The file that failed is `apps/desktop/test/machine-dialog.test.ts`, its case opening "lays out six panes in three columns", with "the window never showed 4 tabs; the page loaded anew under the case": the window's page loaded again under the case, as it does when its socket to the daemon closes.

The phase changes no path `apps/desktop/test/machine-dialog.test.ts` reads that its cases turn on: the file draws neither the Accounts dialog nor the usage panel. Its runs alone, under `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts` in `apps/desktop`, gave these results:

| Tree | Runs | Failed |
|---|---|---|
| `220ae8403`, this phase | 8 | 2: once the same case with "6 tabs" and the page loaded anew, and once every case passed and the stop of the app left a process standing (`expected [ 88358 ] to deeply equal []`) |
| `d0e424215`, phase 2's last commit, the phase's source and test folders restored from it | 2 | 1: the same case with "3 tabs" and the page loaded anew |
| `0423514ee`, the merge base with `origin/release/v0.8.0`, the source and test folders restored from it | 4 | 0 |

The last six runs at `220ae8403` passed. They ran as a probe, with one line added to `apps/desktop/test/built-app.ts#end` that copied the daemon's run folder to the scratch directory before its removal, to read the daemon's log of a failure; no run failed, and the line was taken out after them. They came after the runs at the merge base, so the failures stand in time with the machine's load and not with one tree. Two runs at phase 2's commit cannot tell a failure that phase 1 or 2 brought from one that load alone brings. The file is named in `gaps.md` for the orchestrator's broad run, which reads it again.

The real path of S13, as the *Verified by* cell names it, is `apps/desktop/test/theme-controls.test.ts`, which starts the built app and reads the dialog's rows. It passed in the runs above.

`agentory/config.json` holds no `Fast checks` key, so no fast check ran at this phase's close. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed no line for this phase's cases. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` names `apps/desktop/src/renderer/renderer.ts` and `apps/desktop/src/renderer/index.html`, as at phase 2; this phase grew neither.
