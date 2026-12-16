# Base merge 2: 1797364915-lapsed-inspection-fix-and-new-one-as-one

## What this phase found

**One merge of the release branch, a merge commit.** `ad987d947` merges the release branch at `d37f987c6` into the branch at `a3da79a4a`. It brings #74, the hold of a chain on an account's usage limit (`d37f987c6`). No commit of the branch was rewritten.

**The merge met four content conflicts, and each keeps both works.**

- `apps/desktop/src/renderer/view/line.ts`, `lineText`: #74 gave the row `usage` the chain's sentence beside the row `stopped`, and this work had put what came back before the row `stopped`'s sentence. The merge keeps one line for both rows, and both name what came back before the chain's sentence on a way back.
- `apps/desktop/src/renderer/view/summary.ts`, the doc of `inspectionSinceLook`: #74's row numbers, 13 and 17, with this work's clause on the lapse the person's hand made.
- `apps/desktop/test/screenshots.ts` `VIEWS`: #74's `held` and `machine-hold` and this work's `way-back` and `came-back-sheet`, each where its side put it. The doc of `VIEWS` keeps this work's sentences, and #74 changed none of its sentences.
- `agentory/config.json`, the `screenshots` entry of `Check inputs`: #74's `apps/desktop/test/screenshots-held.ts` and this work's `screenshots-way-back.ts`, `screenshots-comments.ts` and `batch-closes.ts`.

**The row `usage` names what came back on a way back, as the row `stopped` does.** `frame/design.md` W6 has the line name what came back before the words of each state the way back passes through. A way back runs a pass, a round, the gate and the inspector as stages of the chain, and #74 rests the chain on the usage limit between any two of them, so a way back passes through the row `usage` as it passes through the row `stopped`. Without the words the line of a fix held on the usage limit would read as any held chain's, and the person would not see that the fix of what came back is the work that waits. Judged against `frame/design.md` W6 and A6, and the `add` on `docs/product.md` *Foundation*, which says the line names what came back in every state the way back passes through. The case "keeps the state and the row the rule gives, and names what came back before the words of the stage that runs, ..." of `apps/desktop/test/view-line.test.ts` holds it, from fix pass 2's commit `dbde9f87a`. Fix pass 2's `agentic mutate` run broke that one row apart from `stopped` and the case turned red:

```
agentic mutate src/renderer/view/line.ts ... --replace 'return { says: "chain", text: told(chain.says) }' 'return { says: "chain", text: why === "usage" ? chain.says : told(chain.says) }' --tests "node scripts/test-in-electron.mjs test/view-line.test.ts --bail 1" --out <scratch>/mutants-line
mutant 6: red (exit 1, 0.8s)
```

`<scratch>` is the fix pass's scratch directory. The call broke six mutants of the file, and its other five are fix pass 2's.

**#74 inserted the row `usage` as row 9 of the rule of a line's state, so every later row moved down by one.** The citations of the rows' numbers in the merged tree, listed by `git grep -nE "rows? [0-9]+" -- apps/desktop/src apps/desktop/test 'docs/*.md'` and read for the rule of a line's state:

- `apps/desktop/src/renderer/view/came-back.ts`, `ENDS_ON`: git merged it with no conflict, and it still named rows 18 and 19. The merge commit sets rows 19 and 20, `cleared` and `pull-request`.
- `summary.ts`, `inspectionSinceLook`: the conflict above, rows 13 and 17.
- `apps/desktop/src/renderer/view/notifications.ts`, `BRANCH_ROWS`, and `apps/desktop/src/shared/line-state.ts`: #74's numbers, which this work did not change.

The other lines the search printed cite rows of other tables, such as a frame's acceptance rows.

**The screenshot run's count named each work's views alone.** `apps/desktop/test/screenshot-command.test.ts` merged with no conflict, and each side had set the count of the shots of three themes to 492. With both works' views it is 504, and the last shot's index is 503. Commit `8287159b3` sets them. The run of the files the merge's paths list failed at that case, and the case passed after the commit.

**No install.** The merge changed no file the `install` entry of `Check inputs` selects.

**The runs.**

- `npx tsc --noEmit` in `apps/desktop` on the resolved tree, before the merge commit: exit 0.
- `node apps/desktop/scripts/tests-reading.mjs` for the paths the merge resolved (`line.ts`, `summary.ts`, `came-back.ts`, `test/screenshots.ts` and `agentory/config.json`) lists 101 files: 45 of the layers before the built app and 56 built-app files.
- The 45 files, in `apps/desktop` of the worktree, with `node scripts/test-in-electron.mjs <files>`: at `ad987d947`, 44 passed and `screenshot-command.test.ts` failed at the count above; at `8287159b3` that file passed alone; at `63f0ca156`, after fix pass 2, 45 passed, 957 cases.
- The 56 built-app files, at `63f0ca156` in a clone of the branch under the fix pass's scratch directory, with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` in its `apps/desktop`, which built that clone's `dist/`: 49 files passed and 7 skipped, 365 cases passed and 13 skipped, in 120 s. The skipped files are those that skip without a setting this run did not give: `screenshots.test.ts` without `OWLERY_SCREENSHOTS`, and `editor-measurement`, `editor-typed`, `launch`, `memory`, `pane-session` and `role-session`. The worktree's own `dist/` was not rebuilt.
- No file of the layers `process`, `daemon`, `pty` or `app` changed in the merge's resolution or in the commit of the count, so no slowed run was owed.
- No `Fast checks` key stands in `agentory/config.json`, so none ran.
- The screenshot run, owed because the merge's diff changes paths the `screenshots` entry of `Check inputs` selects: `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots OWLERY_SCREENSHOT_THEMES=night-watch pnpm --filter @owlery/desktop run screenshots` in the same clone at `63f0ca156`, 1 file and 1 case passed, in 216 s. The eight shots this work commits, the views `way-back`, `came-back-sheet`, `check-failed` and `pull-request-comments` in both appearances, were opened beside the committed ones. Each differs by #74's work item "Compress the exported history", which the scene now holds, so the inbox counts 23 and the lines below it move down, and by the commits' hashes and the ages the run gives. The line of the way back and the sheet read as before. The eight shots are replaced with the run's, so they show the scene the branch now draws.

**What the merge leaves for another party.** Two sentences of `frame/design.md` name the rule's rows by the numbers of the commit the framer read, and two rows added since moved them: #71's `wrote`, which the branch took at an earlier merge of the release branch, and #74's `usage`. The builder does not write the frame. W6's "A row 14 at a new head" means the row `check`, row 16 at this merge. W7's "row 17 or 18" means the rows `cleared` and `pull-request`, rows 19 and 20 at this merge, which `came-back.ts#ENDS_ON` reads. W6's list of the states the way back passes through also lacks the chain that rests on the usage limit, which the merge's `lineText` gives the words of what came back.
