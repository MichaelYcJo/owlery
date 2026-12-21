# Phase 3: 1797778107-the-daemon-opens-a-release-on-the-integration-branch

## What this phase found

**The frame holds for this phase, but for one statement of *Overlap with the release*.** `frame/plan.md` *Judgments of the run* holds no correction row: none of its rows opens with `Which frame statement this corrects:`. The coordinates of the phase's row stood at `c95d3a07f` as G12 of `frame/design.md` states them: `apps/desktop/src/renderer/index.html` labelled the number's field "Version", and `apps/desktop/test/screenshots-release.ts` waited for the plan's sentence "Cuts release/next on origin from main.", as phase 2 handed it on.

**A departure from the frame: the dialog's label and its shots are made without #1677's part.** The row of #1677 in `frame/plan.md` *Overlap with the release* has #1677 merge first, phase 3 change the label "as #1677 leaves it", and the shots made after #1677's. `c95d3a07f` does not hold #1677's work: `git merge-base --is-ancestor 6038d4366 HEAD`, run at `b980735ad` with `6038d4366` the tip `origin/feat/1677-the-open-dialog-shows-the-daemons-proposal` named when this phase fetched it, exited 1, and `git log origin/release/next` at `981dbb11e` names no commit of #1677. So the build changed the label as `c95d3a07f` holds it. `git diff origin/release/next...origin/feat/1677-the-open-dialog-shows-the-daemons-proposal -- apps/desktop/src/renderer/index.html` adds lines to the dialog's style block and after the list of picks, and changes no line of the number's field, so the two changes of the label's line do not meet. The shots this phase commits show the dialog with no part of #1677. A merge of #1677's work into this branch changes the view they show, and the screenshot run then takes the view `release` again, as the rule of `CLAUDE.md` that opens "A heavy check runs where its input changed" gives it. The orchestrator reads this.

**A choice taken from the `left to the build` row on the words of the field's label.** The label reads "The number the release is planned to take". These are the words of the sentence of `docs/architecture.md` *Code runs the order, the orchestrator judges* that phase 2 wrote, "takes the number the release is planned to take", and of scenario P4. `docs/design.md` *The voice of the window's words* has a label of a part be a noun, and the dialog's other labels are noun phrases of the same length, such as "The pull request that moves the version". By the `chosen` row "The dialog changes the label of the number's field and nothing else of its words", the build kept the dialog's other words, the refusal "Type the version of the release." among them. By *Scope* item 10 it rewrote the comment above the dialog in `index.html`, which named the field "the version". The proofer reads this.

**The new assertion was seen red.** The assertion of the label stands in the first case of `apps/desktop/test/release-dialog.test.ts`, whose title now opens with it, since the case opens the dialog and the file's cases share one app. It was run in `apps/desktop` against the label as `c95d3a07f` holds it, and failed at that assertion with `expected 'Version' to be 'The number the release is planned to …'`:

```
agentic red --timeout 0 --from c95d3a07f --tests "node scripts/test-in-electron.mjs test/release-dialog.test.ts -t 'labels the field'" src/renderer/index.html
agentic red: red (exit 1 with the paths as c95d3a07f holds them, exit 0 at HEAD b980735ad; 0 of 1 paths did not stand at c95d3a07f, and 0 files of HEAD's were taken out; 371.1s)
```

**No mutation run and no seam run.** The phase changes the words of a label and a comment in markup, which adds no unit of behaviour and wires no call, and it removes no assertion, so no `agentic mutate` run is owed (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the rows *Logic* and *A seam the change touches*).

**The suite commands of the phase boundary, each run in `apps/desktop` at `b980735ad`.** `node apps/desktop/scripts/tests-reading.mjs` over the two paths the phase changed printed six test files: `release-dialog.test.ts`, `citations.test.ts`, `file-sizes.test.ts`, `role-bundle-shared-skills.test.ts`, `tests-reading.test.ts` and `themes.test.ts`. The plan names the built-app file of the dialog, run alone and once slowed, and the screenshot run. The second line of each block is the run's count of files.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts
 Test Files  1 passed (1)
```

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts
 Test Files  1 passed (1)
```

The other five files read the changed paths, so they are the broad run's in this last phase. They ran here as well:

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/tests-reading.test.ts test/themes.test.ts
 Test Files  5 passed (5)
```

The screenshot run, with its shots written into this phase's scratch directory, `<scratch>`; the phase committed the two shots of the view `release`, `night-watch-dark-release.png` and `night-watch-light-release.png`, into the folder `screenshots/` of the work item's directory. No other theme draws the label differently, since the change is its words alone.

```
OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots
 Test Files  1 passed (1)
```

`pnpm run typecheck` exited 0, and `node scripts/documents-check.mjs`, run at the repository's top, printed `The documents' leg passed: 8 documents, each with its Korean twin.` The phase did not run the built-app batch `pnpm run test:app`: every built-app file reads the app's bundle, which `index.html` goes into, and the broad run's first gate runs each of them, so `gaps.md` holds the row. `agentory/config.json` declares no `Fast checks` key, so no run over the tree was owed before this record's commit.
