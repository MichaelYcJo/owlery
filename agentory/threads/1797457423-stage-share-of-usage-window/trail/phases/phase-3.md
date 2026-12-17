# Phase 3: 1797457423-stage-share-of-usage-window

## What this phase found

**The frame holds as written.** I checked it against the tree before the build. G10 of `frame/design.md` *Grounding* read true at `2dbc5771e`. The run appends the finished work item's entries to the daemon's ledger in `apps/desktop/test/screenshots-app.ts`, built by `chainEntry` of `apps/desktop/test/chain-roles.ts` and given their sessions by `ranAs` of `apps/desktop/test/screenshots-scene.ts`. G10 names `screenshots-scene.ts` for `chainEntry`, and that function stands in `chain-roles.ts`. No choice turns on that difference, so it is no statement to fold. `frame/plan.md` *Judgments of the run* holds no correction row. The four operations of `frame/design.md` `## Rule changes` on `docs/design.md` *A pull request that changes the window carries its screenshots* and on `docs/design.ko.md` *창을 바꾸는 PR은 스크린샷을 싣습니다* are written, each `to` as the design gives it.

**`frame/plan.md` *Alternatives considered* row 7, taken: the values each window of the scene's entries carries.** `FINISHED_RISES` in `apps/desktop/test/screenshots-scene.ts` gives the handed account's weekly window, `seven_day`, these values:

- round 1 rises from 0.12 to 0.15, and its cell reads "Weekly limit 3%";
- round 2 rises from 0.152 to 0.155, and its cell reads "Weekly limit under 1%";
- the inspection rises from 0.16 to 0.178, and its cell reads "Weekly limit 2%";
- the fix pass and the gate keep no windows, so their cells are empty.

Each value stays under the 0.18 that the scene's `accounts.json` keeps for that account's weekly window. That gives the `docs/design.md` paragraph the stage at a whole percent or more and the stage under one that it asks for. Judged against that paragraph's `to` and S12.

**The screenshot run now checks the column.** The view `finished` in `apps/desktop/test/screenshots-views.ts` waits for each stage's cell under "Limit used", as `LIMIT_CELLS` lists them, and for the sentence on the limit used under the sums. The view `picked` opens through `finished`, so its shot waits for the same cells. Two breaks were each seen red, as the run's failure at that wait:

- In `apps/desktop/test/screenshots-scene.ts`, round 2's rise was made a whole percent.
- In `apps/desktop/src/renderer/sheet.ts#backParts`, the sentence was taken out.

```
agentic mutate test/screenshots-scene.ts --replace "[0.152, 0.155]" "[0.152, 0.17]" --timeout 600 --tests "<scratch>/run-shots.sh" --out <scratch>/mutants-scene
red: the cases failed against the mutation (exit 1) (262.1s)
```

```
agentic mutate src/renderer/sheet.ts --replace '...(back.limitUsed === null ? [] : [withCode("limit-used-says", back.limitUsed, "p")]), ' '' --timeout 600 --tests "<scratch>/run-shots.sh" --out <scratch>/mutants-sheet
red: the cases failed against the mutation (exit 1) (270.2s)
```

`<scratch>` is this phase's scratch folder. `<scratch>/run-shots.sh` runs `pnpm --filter @owlery/desktop run screenshots` with the session's variables unset and `OWLERY_SCREENSHOT_DIR` set to a new folder under `<scratch>`. Each mutant's output names the wait of the view `finished` as the one the window never met. No seam is touched. The phase changes the scene's data and one wait of the run, and it moves no unit and narrows no case (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*).

**What the shots show, for the round.** At 1440 by 900 the sheet of the view `finished` shows its head and round 1's line, and the view `picked` shows round 1's line with its record open, with round 2's caption row at the foot. So the pictures show "Weekly limit 3%" and the fix pass's empty cell. The line that reads "under 1%", the inspection's line, the gate's empty cell and the sentence under the sums stand below the fold in both views. The run's wait above holds them, and the pictures do not show them. The `docs/design.md` paragraph says what the sheet shows, and it already listed parts below the fold, such as the gate's empty model cell. Judged against that paragraph and S12, which name what the sheet shows in those views.

**The wrap that phase 2 named, as the shots show it.** In Night watch and Desk the cell of round 1 wraps to "Weekly limit" over "3%". In Register, where the facts take the fixed-width face, it wraps to "Weekly" over "limit 3%", and the cost wraps to "$0.28" over "converted". The fix pass's name wraps to three lines in every theme: "Fix pass", "on round", then "1" alone. In Register its "No cost reported" also wraps to two lines. Each wrap falls at a space and nothing overlaps. The name "1" standing alone on its line reads as the most broken of them. `docs/design.md` *Components and their states* says nothing of a wrap, so the round reads these against that row.

**The shots committed.** These are the views `finished` and `picked`, each in the dark and the light appearance of Night watch, Register and Desk, twelve files under `screenshots/`. A run with `OWLERY_SCREENSHOT_THEMES` naming more than Night watch did not end in time. The case of `apps/desktop/test/screenshots.test.ts` that draws the views is bounded at 300 s. Its comment says that the case took 92 s alone on 2026-12-07, and the plain run below took 200.9 s:

- `OWLERY_SCREENSHOT_THEMES=all` exited 1. The case timed out at 300 s in Register's light appearance, while it waited for the form's list of issues after the view `pick-asks`, so it drew no Desk view. By then it had written 299 files, the views `finished` and `picked` of Night watch and Register among them. Those eight files are the ones committed from that run.
- `OWLERY_SCREENSHOT_THEMES=desk` exited 1 the same way. It timed out in Desk's light appearance, after the view `delete`, while it waited for the click of `#delete-cancel`, and it had written 309 files. The four Desk files are committed from that run.

For each committed file, the view `finished` met its wait in that theme before the timeout, since the run went on to views that come after it in `VIEWS`. Both runs and the plain run below ran at `b5b2a557c`.

**The runs of the phase's set.** This is the plan's last phase. Its set is the plan row's commands and the files the phase changed. The phase changed no `*.test.ts` file. `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths printed six files: `apps/desktop/test/citations.test.ts`, `file-sizes.test.ts`, `screenshot-command.test.ts`, `screenshots.test.ts`, `tests-reading.test.ts` and `themes.test.ts`, all under `apps/desktop/test/`. The `Broad gate` key's command runs their suite.

- `pnpm --filter @owlery/desktop run screenshots` with `OWLERY_SCREENSHOT_DIR` in the scratch folder exited 0 at `b5b2a557c`, and ended `Tests  1 passed (1)` in 200.92 s.
- `node scripts/test-in-electron.mjs test/screenshots.test.ts test/file-sizes.test.ts` in `apps/desktop` exited 0 and ended `Test Files  1 passed | 1 skipped (2)`. Without `OWLERY_SCREENSHOTS` the screenshot file runs no case.
- I also ran the four other files of the listing, `node scripts/test-in-electron.mjs test/citations.test.ts test/screenshot-command.test.ts test/tests-reading.test.ts test/themes.test.ts` in `apps/desktop`. It exited 0 and ended `Test Files  4 passed (4)`.
- `pnpm run typecheck` in `apps/desktop` exited 0 on the tree that `b5b2a557c` then took as it stood.
- The phase changed no path that the `test:app` entry of `Check inputs` selects, so no built-app run was owed.

My first screenshot run started while the second command above was running. Both build the app into `apps/desktop/dist/`. The screenshot run's build failed with `ENOENT` on `dist/bundle/workflows/owl-chain.json` and ran no case. I ran it again after the other run had ended.

**The `Fast checks` key.** `agentory/config.json` holds no `Fast checks` key, so no command ran over the tree for it.
