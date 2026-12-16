# Phase 5: 1797363383-stage-and-work-item-budget

## What this phase found

**The frame held for this phase, read with its correction rows, with no gap filled.** Each path of `frame/plan.md` *Technical context* that this phase touches stands (`apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/src/daemon/budgets.ts` for the file's name). The third correction row of *Judgments of the run* has the view `app-settings` scroll the dialog to the budgets before its shot, and the build did so. The scene's values are the ones `frame/design.md` Scope item 7 and the operation on *A pull request that changes the window carries its screenshots* name: the review rounds at 400,000 tokens and each work item at $20.00. Judged against `frame/design.md` *Rule changes* and `docs/design.md` *Components and their states*.

**Rule changes written.** The `add` of the paragraph "The screenshot run's scene sets two budgets" in `docs/design.md` *A pull request that changes the window carries its screenshots* and its Korean edition in `docs/design.ko.md` *창을 바꾸는 PR은 스크린샷을 싣습니다*, each `to` as `frame/design.md` states it, placed after the paragraph of the stage models and ranges. With them, each operation of `## Rule changes` stands in the documents.

**What was built.** `apps/desktop/test/screenshots-app.ts` writes `budgets.json` (`BUDGETS_FILE`) into the daemon's run folder beside `stage-models.json`. The view `app-settings` of `apps/desktop/test/screenshots-views.ts` waits until the fields hold "400,000" in the review rounds' tokens, "20.00" in the work item's dollars and nothing in the builds' tokens, then scrolls `#app-settings-budgets` into view, so the dialog's scroll stands at its foot, where the budgets and "Save" and "Cancel" show together. The comment of `apps/desktop/test/screenshots.test.ts` names the two budgets.

**A frame line HEAD does not contradict, with one difference named.** The operation says the shot shows "Review rounds" with "400,000" and "Each work item" with "20.00". The shots show both, and the top of the dialog, which holds the editor and the first stages' rows, is above the shot's first row ("Frames" cut at the top edge). That is the third correction row's reading, and no statement to fold.

**Shots opened and read.** The six files of `agentory/threads/1797363383-stage-and-work-item-budget/screenshots/` (`night-watch`, `register` and `desk`, each dark and light) were opened. Each shows the dialog scrolled so that "Budgets" with its columns "Tokens" and "Dollars" stands under the stages' sentence, the seven rows, "400,000" in "Review rounds", "20.00" in "Each work item" with "$" before it, "No budget" in every other field, the sentence under the rows and "Cancel" and "Save" in the window. Read against `docs/design.md` *Components and their states*: the fact face (`font-fact`) holds the numbers, and it differs by theme as the themes' faces do, in `register` the fixed-width face. The shot ends with the foot's buttons on the dialog's ground, as the correction row states.

**Seen red.** The scene's `budgets.json` is a unit of the run's own scene, and the case that holds it is the view's `until`, inside `test/screenshots.test.ts`. Two breaks of the scene each failed that file; with the file at HEAD it passes. The scroll to the budgets has no case of its own (the file `gaps.md` names this): the shots hold it.

```
agentic mutate test/screenshots-app.ts --replace 'tokens: 400_000, usd: null' 'tokens: null, usd: null' --replace 'workItem: { tokens: null, usd: 20 }' 'workItem: { tokens: null, usd: null }' --tests "env OWLERY_SCREENSHOTS=1 OWLERY_TEST_ALONE=1 OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/mut-shots node scripts/test-in-electron.mjs test/screenshots.test.ts --bail 1" --timeout 600 --out <scratch>/mutants
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (1215.9s)
```

**The seams the diff touches** are the scene's write of `budgets.json` and the view's wait and scroll. The first is the two breaks above, each of a field's value in the file. The view's `until` was not broken apart: a break of its values is the `budgets.json` break, since it fails the wait. The scroll was not broken: no case reads it.

**Suites and census.** The *Phase boundary* set is the five files that `node apps/desktop/scripts/tests-reading.mjs` names for `test/screenshots-app.ts`, `test/screenshots-views.ts`, `test/screenshots.test.ts`, `docs/design.md` and `docs/design.ko.md`: `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/screenshots.test.ts`, `test/tests-reading.test.ts` and `test/themes.test.ts`. The last four ran as one launcher command in `apps/desktop` with `OWLERY_BACKGROUND=1`; `test/screenshots.test.ts` runs only with its own variable, so its run is the screenshot run below. `pnpm run typecheck` in `apps/desktop`: exit 0. The `Fast checks` key is not declared in `agentory/config.json`, so the run it asks for was not taken.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/tests-reading.test.ts test/themes.test.ts
Test Files  4 passed (4)
```

**The screenshot run.** `pnpm --filter @owlery/desktop run screenshots` with `OWLERY_TEST_ALONE=1`, `OWLERY_BACKGROUND=1` and `OWLERY_SCREENSHOT_DIR=<scratch>` at 05d6d9778, in the default theme: `158 screenshots`, `Tests  1 passed (1)`, 184.9 s. The same with `OWLERY_SCREENSHOT_THEMES=register` and with `desk` ended on the case's limit of 300 s, with 297 and 296 of 316 files written and the view `app-settings` among them; and a first run with both themes at once stopped the same way. No file of any run is a pass of the case in those themes: the row of `gaps.md` names it, and the shots committed are of the files those runs wrote. The only view that changes is `app-settings`, and the other views draw nothing of the dialog, so the committed shots are the six of that view and no other.

**The real path.** *Verified by* of phase 5 names the screenshot run as the real path of S16: the product's own app, built, whose daemon read the `budgets.json` the scene wrote, and whose Settings dialog drew them, as the shots show. It ran with the stand-in for the login shell and the folder of its own that every start of the built app uses, so it holds the dialog and the daemon's file, and no agent session.
