# Phase 3: 1797457420-stopped-pull-request-stage-restart

## What this phase found

**The frame holds for phase 3, read with its two correction rows.** The rows correct *Scope* item 5, which phase 1 built, and *Scope* item 6, which phase 2 built. *Scope* item 8, S11 and the four `change` operations of `## Rule changes` on `docs/design.md` *A pull request that changes the window carries its screenshots* and its Korean edition hold as they state, and the `#pull-request-retry`, `[data-retry-says]` and `#pull-request-retry-act` names that phase 2's record gives stand in the tree.

**Choice from the `left to the build` row "The name of the screenshot view phase 3 adds": `pull-request-retry`, and its work item "Send the history digest".** Reader: the orchestrator, which commits and compares the shots of the views the work item adds. The view's name follows `pull-request-offered` and `pull-request-hotfix`, which stand beside it in `apps/desktop/test/screenshots.ts#VIEWS` and in the list of `docs/design.md`. The work item stands among the scene's stored ones (`apps/desktop/test/screenshots-scene.ts#STORED`), after the held one, so no id of the work items the form makes moved except by the one. The shots are `night-watch-dark-pull-request-retry.png` and `night-watch-light-pull-request-retry.png` in the work item's `screenshots/`.

**A gap of the frame, filled: the scene's count of work items in the test files' comments, and the view list's size in the logic case.** *Scope* item 8 and the operations of `## Rule changes` name the count in `docs/design.md` and its Korean edition. They do not name three places in the tests that hold it too: the comment at the head of `apps/desktop/test/screenshots.test.ts`, the comment in it that says when the scene stands, and the comment of the view `cleared-again` in `apps/desktop/test/screenshots-views.ts`, which said twenty-three where `WORK_ITEMS` held twenty-three. The build moved each to twenty-four, the count `WORK_ITEMS` now holds. The logic case in `apps/desktop/test/screenshot-command.test.ts` counts the shots of three themes and two appearances, so one more view moves it from 504 to 510, and the last shot to index 509. Reader: the proofer of the round that reads phase 3. Judged against `frame/design.md` *Scope* item 8.

**A frame statement the tree does not hold: the document's count of the scene's work items.** `docs/design.md` says twenty-two invented work items, and `WORK_ITEMS` held twenty-three before this phase, so the document was one short at `77ade5581`, where the release branch was cut. The operation of `## Rule changes` moves the document's count from twenty-two to twenty-three, and the build wrote it as the design states it, so the document now says twenty-three where `WORK_ITEMS` holds twenty-four. No statement to fold: the difference is older than this work item. The enumeration that follows the count in that sentence names no work item that rests on the usage limit, which `WORK_ITEMS` holds as `HELD`. Reader: the orchestrator, for a follow-up that sets the count and the enumeration right.

**A constraint found by trying: a longer sidebar list covers the repository's menu and the first press of a view.** With the scene's twenty-fourth work item, `scrollIntoView` of the views that stand lower in the list left the list scrolled, so the next view that presses the repository's menu, `release` in `apps/desktop/test/screenshots-release.ts`, was refused at its first press: "at its middle stands select#sidebar-filter". The build scrolls the list to its top before that press, as `openSettings` does, and scrolls the work item of `pull-request-offered` into sight before its press, as `pull-request-hotfix` does, since its row stood under the status line. No view that follows `release` failed. The `leave` hooks of the views were not touched, because the one press that failed is the one that now scrolls the list itself.

**The shot of the new view waits for the inspection sheet to be read.** The first run captured the dark shot while the sheet said "Reading the records." The view now waits, as `pull-request-offered` does, for the foot's "Cleared at", the sheet's tab and its stages. The shot shows the pull request section's sentence "The pull request stage stopped where it failed (gh pr create exited with 1: HTTP 401: Bad credentials), and a press runs it again at the cleared commit" over "Retry pull request", and no "Open pull request". The scene's chain holds a stopped pull request stage with no pull request stored, and its worktree holds a cleared inspection committed with git, so no press and no start of a chain runs in the scene, and the chain's refusal of a worktree whose `config.json` names no broad gate (phase 2's record) does not reach it.

**Each seam the change touches was broken, and the screenshot run went red on each.** The seam is the scene's chain and its worktree, in `apps/desktop/test/screenshots-app.ts`, which the daemon reads at its start and the window draws. The view `pull-request-retry` of `apps/desktop/test/screenshots-views.ts` is the case, and it failed at its wait "the window never showed the view of Send the history digest, whose chain stopped where its pull request stage failed" on each break: the stage stored `finished` in place of `failed`, the commit of the cleared inspection's records taken out of the worktree, and the chain left off the stored work item. The run is the one command of `Heavy commands`, with the strip of the session's variables, `OWLERY_SCREENSHOT_DIR` naming a folder of the phase's scratch directory, and `--bail=1`:

```
agentic mutate test/screenshots-app.ts --cwd "$PWD" --timeout 400 --out "<scratch>/mutants-app" --tests "env OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts --bail=1" --replace 'state: "failed", failure: RETRYABLE_FAILURE' 'state: "finished", failure: RETRYABLE_FAILURE' --replace 'commitInspection(retryableAt.worktree, { workItem: RETRYABLE_RECORDS, branch: retryableAt.branch, base: retryableAt.baseCommit });' '' --replace ', chain: retryableChain }]' ' }]'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (392.7s)
```

The phase adds no unit of behaviour: each file it writes is the scene's own, so no other mutation run applies.

**The phase's runs**, each in `apps/desktop` under the strip of the session's variables, at `2a9b40f16`. `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths printed `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/screenshot-command.test.ts`, `test/screenshots.test.ts`, `test/tests-reading.test.ts` and `test/themes.test.ts`. The five that start with no app ran in one call of the launcher:

```
node scripts/test-in-electron.mjs test/screenshot-command.test.ts test/citations.test.ts test/file-sizes.test.ts test/tests-reading.test.ts test/themes.test.ts
      Tests  59 passed (59)
```

```
pnpm run typecheck
exit 0
```

The command `screenshots` of `Heavy commands`, with `OWLERY_SCREENSHOT_DIR` set to a folder of the scratch directory, passed and wrote the shots of the 85 views of the list in the two appearances of Night watch. It is the run on the real path of S11, since it starts the built app, and the shots of the new view were read in both appearances:

```
pnpm --filter @owlery/desktop run screenshots
170 screenshots in <scratch>/shots
 Test Files  1 passed (1)
```

`test/screenshots.test.ts` is a file of the layer `app` the phase changes, and without `OWLERY_SCREENSHOTS` its one case skips, so its run under `OWLERY_TEST_SLOW=1` ran no case (`1 skipped`). The screenshot run is the only run of that case, and it is not run slowed, since the slowed page changes what a screenshot captures. The *Verified by* cell of phase 3 does not name `OWLERY_BACKGROUND=1 pnpm run test:app`, and the phase changes no path under `apps/desktop/src/`, so it did not run. The records root's `config.json` declares no `Fast checks` key, so no fast check ran.

**`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0`** printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, and that export has stood read as a type (`View`) by `screenshots-views.ts` and the scene since before this phase. **`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`** names `apps/desktop/test/screenshots-views.ts` at 884 lines, from 875: the file holds the views' scripts, and this phase added one view's script to it.
