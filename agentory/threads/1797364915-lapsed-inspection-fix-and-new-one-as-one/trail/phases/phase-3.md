# Phase 3: 1797364915-lapsed-inspection-fix-and-new-one-as-one

## What this phase found

### The base merge

Phase 3 builds on the merge of the release branch at `fcf7b025a`, whose second parent is `a4625dfdb`, #1353's squash merge. That merge moved the construction of the daemon's parts out of `apps/desktop/src/daemon/daemon.ts` into `apps/desktop/src/daemon/daemon-parts.ts` and the builders `apps/desktop/src/daemon/daemon-wiring-<group>.ts`. No wiring of this work moved with it. `git diff --stat a4625dfdb HEAD` over `daemon.ts`, `daemon-parts.ts` and each `daemon-wiring-*.ts` prints one line changed in `daemon.ts`: phase 2's comment that names `daemon-reads.ts#ReadsSubject.cameBackOf`. This work's reads and its hand stand in `daemon-reads.ts` and `daemon-line-comments.ts`, which the merge did not change.

The first spawn of phase 3 ran the typecheck at the merge, and its run of the merge's test files gave no verdict, since the machine's disk was full. Those files are the 173 that `node apps/desktop/scripts/tests-reading.mjs` printed for the merge's paths, 118 of the layers before the built app and 55 of the layer `app`. This spawn ran them again at `031846b36`, the merge with the correction row of `frame/plan.md` *Judgments of the run* and no code after it, the commands typed in `apps/desktop` and `<list>` a file of this phase's scratch folder:

- `node scripts/test-in-electron.mjs $(cat <list of the 118>)`: exit 0, 1,176 cases passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <list of the 55>)`: exit 0, 48 files passed and 7 skipped.

### The frame against the tree

The frame as its correction row corrects it holds at `031846b36`. `inspection-sheet-records.ts#earlierOf`, `came-back.ts#handedBetween`, `comment-batch.ts#BatchCommentRead.close`, `records-sent.ts#backRecordsSent`, `inspection-sheet.ts#earlierPart` and `renderer/shared.ts#earlierList` stand as G5 and the row name them. The `from:` of the `## Rule changes` operation on the sentence of the sheet in `docs/product.md` *The inspection*, and its Korean edition, stood verbatim. Each other operation of `## Rule changes` already stood in the policy documents from phases 1 and 2, each found by a search for its `to`.

### Departures from the frame

- **The scene of the sheet commits in the worktree of the work item the view `way-back` uses, and not in another one.** The design's `add` on `docs/design.md` *A pull request that changes the window carries its screenshots* says the run commits the closed batch and the later inspection "in another" work item's worktree. The build commits them in the view `came-back-sheet` alone, in the worktree of the work item cleared with no pull request, and takes them back at the view's leave, as phase 2 did for the view `way-back` (`apps/desktop/test/screenshots-way-back.ts`). A way back committed for the whole run would move that work item's line, the bell's count and the summary in every other shot. The `add` stands in `docs/design.md` as the design words it, so the text there says "another" work item's worktree while the scene uses the same one. The frame's `add` is no line the builder writes, so the orchestrator reads this.

### Gaps of the frame filled

- **The words of what came back on the sheet.** W9 names what the list holds and words none of it. Each event is one sentence: "The check `records` came back in batch 1 and was fixed in `86cb04d`.", "`lee`'s comment came back in batch 1 and was rejected.", "A deleted account's comment came back in batch 2 and is open.", and "was fixed." where the close names no commit. A rejected close's answer stands apart under its sentence, in the muted ink, since it is the crafter's own text and can run long. The sentences stand in `apps/desktop/src/shared/inspection-sheet.ts#cameBackLine`, and `docs/design.md` *The voice of the window's words* was the guide. A person reads them, and the round reads them.
- **Where the list stands.** W9 puts it after the sentence on what the way back cost. It is a `ul.came-back` inside the earlier inspection's row of `#back .earlier`, after `.cost`, and a row whose way back holds no handed section draws no list (`renderer/shared.ts#earlierList`). Its style stands beside the earlier inspections' in `apps/desktop/src/renderer/index.html`.
- **Which closes H5's `answer` takes.** H5 gives `answer` to a rejected close. Phase 2 reads a `deferred` close as `rejected` (phase 2's record), so the build gives a deferred close's answer too, and a `fixed` close's `answer:` line gives none (`came-back.ts#fixOf`). The proofer reads this.
- **The close read at the head.** H5 says the closes are read "as the batch's close blocks hold them" and names no commit. The build reads them at the head, as H4 reads them, so a close written after the way back's last commit shows on the sheet (`inspection-sheet-records.ts#earlierOf`).
- **The field is always sent by this build.** H5 makes `cameBack` optional for a daemon of an earlier build. This build sends `[]` for an earlier inspection with no handed section, as it sends `earlier` always, and a window reads an absent field as none.
- **One reader of a batch's handed sections.** H5 needs the close's commit and answer, which H4's `CameBackEvent` does not carry. `came-back.ts#handedBetween` now gives `CameBackFix`, and `#cameBackAt` maps each to H4's event, so the work item the daemon sends keeps H4's shape. The existing case of `handedBetween` in `test/came-back.test.ts` gained the two fields.
- **A helper for the close blocks.** `test/came-back.test.ts`, `test/inspection-sheet-records.test.ts`, `test/inspection-sheet-view.test.ts` and the screenshot view each append a pass's close blocks to a batch record. The text that did it in `test/came-back.test.ts` moved to `apps/desktop/test/batch-closes.ts#withCloses`, which the others import. `apps/desktop/test/batch-closes.ts` and `apps/desktop/test/screenshots-comments.ts`, which #71 added and phases 1 and 2 left out, joined the `screenshots` entry of `Check inputs` in `agentory/config.json`, as *Scope* item 8 states.
- **The list of views in `apps/desktop/test/screenshots.ts`.** The comment over `VIEWS` named neither the view `pull-request-comments` nor the view `way-back`. It now names both with the new view `came-back-sheet`.

### Choices from `left to the build` rows

None of L1, L2 and L3 met this phase. No file passed 1,000 lines: `apps/desktop/src/renderer/shared.ts` grew from 819 to 822 lines, past the guide of 800, and `apps/desktop/src/renderer/index.html` from 1,908 to 1,915 lines. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` names both, and the proofer reads them.

### Cases shown able to fail

The cases that hold code which stood before the phase were each shown `seen red` against `031846b36`, the commands typed in `apps/desktop`. They hold `came-back.ts#handedBetween`, `inspection-sheet-records.ts#earlierOf`, `inspection-sheet.ts#earlierPart`, `records-sent.ts#backRecordsSent` and `renderer/shared.ts#earlierList`, and the count of the screenshot run's files.

```
agentic red --from 031846b36 --tests "node scripts/test-in-electron.mjs test/came-back.test.ts -t 'H5'" src/daemon/came-back.ts src/shared/protocol-back-records.ts
agentic red: red (exit 1 with the paths as 031846b36 holds them, exit 0 at HEAD 43db9f080; 0 of 2 paths did not stand at 031846b36, and 0 files of HEAD's were taken out; 166.0s)
```

```
agentic red --from 031846b36 --tests "node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts -t 'what came back on its way back'" src/daemon/inspection-sheet-records.ts src/shared/protocol-back-records.ts
agentic red: red (exit 1 with the paths as 031846b36 holds them, exit 0 at HEAD 6e5116a02; 0 of 2 paths did not stand at 031846b36, and 0 files of HEAD's were taken out; 2.9s)
```

```
agentic red --from 031846b36 --tests "node scripts/test-in-electron.mjs test/inspection-sheet.test.ts -t 'came back on its way back'" src/shared/inspection-sheet.ts src/shared/protocol-back-records.ts
agentic red: red (exit 1 with the paths as 031846b36 holds them, exit 0 at HEAD 43db9f080; 0 of 2 paths did not stand at 031846b36, and 0 files of HEAD's were taken out; 1.6s)
```

```
agentic red --from 031846b36 --tests "node scripts/test-in-electron.mjs test/records-sent.test.ts -t 'earlier inspection'" src/daemon/records-sent.ts src/shared/protocol-back-records.ts
agentic red: red (exit 1 with the paths as 031846b36 holds them, exit 0 at HEAD 43db9f080; 0 of 2 paths did not stand at 031846b36, and 0 files of HEAD's were taken out; 1.8s)
```

```
OWLERY_BACKGROUND=1 agentic red --from 031846b36 --tests "node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t 'earlier inspection'" src/renderer/shared.ts src/renderer/index.html src/shared/inspection-sheet.ts src/shared/protocol-back-records.ts src/daemon/came-back.ts src/daemon/inspection-sheet-records.ts
agentic red: red (exit 1 with the paths as 031846b36 holds them, exit 0 at HEAD 6e5116a02; 0 of 6 paths did not stand at 031846b36, and 0 files of HEAD's were taken out; 11.6s)
```

```
agentic red --from 031846b36 --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts -t 'names one file for each view'" test/screenshots.ts
agentic red: red (exit 1 with the paths as 031846b36 holds them, exit 0 at HEAD cbe289ab8; 0 of 1 paths did not stand at 031846b36, and 0 files of HEAD's were taken out; 1.7s)
```

Each failing line reads the guard its case names: the events with no `commit` and no `answer`, the earlier inspections with no `cameBack`, `expected undefined` for the sheet's list, the name and the answer sent uncut, the window's row with no list, and 162 files where the list holds 164. The built-app case's first red, at `43db9f080`, failed by a throw where the case read the colour of an answer the old window did not draw; `6e5116a02` reads a missing element as null, and the red above fails at the case's assertion.

### Mutation claims

The commands were typed at the repository's top, `<scratch>` being this phase's scratch folder.

The breaks of `apps/desktop/src/daemon/came-back.ts#fixOf` and of `#cameBackAt`'s map to H4's event, under `test/came-back.test.ts`:

```
agentic mutate apps/desktop/src/daemon/came-back.ts --replace 'const fixed = close?.verdict === "fixed";' 'const fixed = close !== null;' --replace 'commit: fixed ? close.commit : null' 'commit: null' --replace 'answer: close !== null && !fixed ? close.answer : null' 'answer: close?.answer ?? null' --replace 'answer: close !== null && !fixed ? close.answer : null' 'answer: null' --replace '(await handedBetween(worktree, place, commit, head)).map(eventOf)' '(await handedBetween(worktree, place, commit, head))' --replace '(await handedBetween(worktree, place, before, commit, head)).map(eventOf)' '(await handedBetween(worktree, place, before, commit, head))' --tests "node scripts/test-in-electron.mjs test/came-back.test.ts" --cwd apps/desktop --out <scratch>/mutants-came-back
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (17.8s)
```

The breaks of the seam between `apps/desktop/src/daemon/inspection-sheet-records.ts#earlierOf` and `came-back.ts#handedBetween`, under the earlier inspections' cases of `test/inspection-sheet-records.test.ts`. Mutant 3 names a commit no scope holds, so it fails by a throw:

```
agentic mutate apps/desktop/src/daemon/inspection-sheet-records.ts --replace 'await handedBetween(worktree, place, commit, last, head)' 'await handedBetween(worktree, place, commit, head, head)' --replace 'await handedBetween(worktree, place, commit, last, head)' 'await handedBetween(worktree, place, commit, last)' --replace 'await handedBetween(worktree, place, commit, last, head)' 'await handedBetween(worktree, place, made, last, head)' --replace 'const cameBack = last === undefined ? [] : await' 'const cameBack = [] ?? await' --replace 'wayBack: [], cameBack: [] });' 'wayBack: [] });' --tests "node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts -t earlier" --cwd apps/desktop --out <scratch>/mutants-sheet-records
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (20.2s)
```

The breaks of `apps/desktop/src/daemon/records-sent.ts#backRecordsSent`'s cut of what came back, under `test/records-sent.test.ts`:

```
agentic mutate apps/desktop/src/daemon/records-sent.ts --replace 'name: cutText(fix.name)' 'name: fix.name' --replace 'answer: cutText(fix.answer)' 'answer: fix.answer' --tests "node scripts/test-in-electron.mjs test/records-sent.test.ts" --cwd apps/desktop --out <scratch>/mutants-records-sent
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.2s)
```

The breaks of `apps/desktop/src/shared/inspection-sheet.ts#cameBackLine` and `#earlierPart`, under `test/inspection-sheet.test.ts`. Two survived the first run. The test of a rejection before the answer was given survived, since the daemon gives an answer to a rejected close alone (`came-back.ts#fixOf`), so no state reaches the sheet with an answer on another close. The test was taken out at `d57f37b84`. The test `close === "rejected"` read as `close !== "fixed"` after `open` survived too, an equivalent break over the three closes. `d57f37b84` reorders the test so that `fixed` is the one named, and its break `close !== "rejected"` is equivalent the same way, which the second run's survivor is:

```
agentic mutate apps/desktop/src/shared/inspection-sheet.ts --replace 'answer: close === "rejected" ? answer : null' 'answer' --replace 'const what = kind === "check" ? `The check \`${name ?? ""}\``' 'const what = kind === "check" ? `The check ${name ?? ""}`' --replace ': name === null ? "A deleted account'"'"'s comment"' ': name === undefined ? "A deleted account'"'"'s comment"' --replace 'const closed = close === "open" ? "is open"' 'const closed = close === "fixed" ? "is open"' --replace ': close === "rejected" ? "was rejected"' ': close !== "fixed" ? "was rejected"' --replace ': commit === null ? "was fixed" :' ': commit !== null ? "was fixed" :' --replace 'came back in batch ${String(batch)} and' 'came back and' --replace 'cameBack: (earlier.cameBack ?? []).map(cameBackLine),' 'cameBack: [],' --tests "node scripts/test-in-electron.mjs test/inspection-sheet.test.ts" --cwd apps/desktop --out <scratch>/mutants-sheet
agentic mutate: 8 mutants, 6 red, 2 SURVIVED, 0 with no verdict (6.5s)
agentic mutate apps/desktop/src/shared/inspection-sheet.ts --replace ': close === "fixed" ? (commit === null' ': close !== "rejected" ? (commit === null' --replace ': close === "fixed" ? (commit === null' ': close === "open" ? (commit === null' --replace 'came back in batch ${String(batch)} and ${closed}.`, answer };' 'came back in batch ${String(batch)} and ${closed}.`, answer: null };' --tests "node scripts/test-in-electron.mjs test/inspection-sheet.test.ts" --cwd apps/desktop --out <scratch>/mutants-sheet-2
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (2.7s)
```

The breaks of the window's drawing, `apps/desktop/src/renderer/shared.ts#earlierList` and the muted ink of an answer in `apps/desktop/src/renderer/index.html`, under the built-app case of the earlier inspection:

```
OWLERY_BACKGROUND=1 agentic mutate apps/desktop/src/renderer/shared.ts --replace '...(answer === null ? [] : [withCode("answer", answer, "p")])' '' --replace '...(cameBack.length === 0 ? [] : [came])' '' --replace 'withCode("event-says", says, "p")' 'part("event-says", says)' --tests "node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t 'earlier inspection'" --cwd apps/desktop --out <scratch>/mutants-renderer
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (22.1s)
OWLERY_BACKGROUND=1 agentic mutate apps/desktop/src/renderer/index.html --replace '#back .earlier-run .came-back .answer { color: var(--ink-muted);' '#back .earlier-run .came-back .answer {' --tests "node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t 'earlier inspection'" --cwd apps/desktop --out <scratch>/mutants-html
red: the cases failed against the mutation (exit 1) (11.4s)
```

### The runs at the phase's boundary

The set is the test files `node apps/desktop/scripts/tests-reading.mjs` printed for the paths changed between `031846b36` and `d57f37b84`: 180 files of the layers `logic`, `process`, `daemon` and `pty`, and 55 of the layer `app`. The files the plan's row names, `test/inspection-sheet-records.test.ts`, `test/inspection-sheet.test.ts` and `test/inspection-sheet-view.test.ts`, are among them, and so are the tree-wide files `test/file-sizes.test.ts` and `test/citations.test.ts`. The commands were typed in `apps/desktop`.

- `node scripts/test-in-electron.mjs $(cat <list of the 180>)` at `d57f37b84`: exit 1, 2,027 cases passed and 2 failed. `test/screenshot-command.test.ts` "names one file for each view in each appearance of each theme" counted 486 files, the views before the view `came-back-sheet`; the count was changed at `cbe289ab8`. `test/daemon-merge-pull-request.test.ts` "refuses, with the daemon's sentence and no gh, a work item with no branch" failed as it failed in phase 1's run, which `gaps.md` *Not done* names; phase 3 changed no path it reads but those of the sheet. `node scripts/test-in-electron.mjs test/screenshot-command.test.ts test/daemon-merge-pull-request.test.ts` at `cbe289ab8` then gave exit 0, 24 cases passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <list of the 55>)` at `d57f37b84`: exit 0, 48 files passed and 7 skipped.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/came-back.test.ts test/inspection-sheet-records.test.ts` at `cbe289ab8`, the files of the layer `process` the phase changes: exit 0, 21 cases passed.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts` at `cbe289ab8`, the file of the layer `app` the phase changes beside `test/screenshots.test.ts`, which the screenshot run below runs: exit 0, 5 cases passed.
- `pnpm run typecheck`: exit 0 at `d57f37b84`, and again at `5f62ba152`.
- `node scripts/documents-check.mjs`: exit 0, "The documents' leg passed: 8 documents, each with its Korean twin."
- `node apps/desktop/scripts/tests-reading.mjs` printed, for the paths changed between `d57f37b84` and `5f62ba152`, `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/screenshot-command.test.ts` and `test/screenshots.test.ts`. `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/screenshot-command.test.ts` at `5f62ba152`: exit 0, 32 cases passed. The screenshot run below runs `test/screenshots.test.ts`.
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots` at `d57f37b84`: exit 0 and 164 screenshots, but the shot of the view `came-back-sheet` drew the sheet read at the new head beside the work item's inspection still read at run 1's commit. The view's wait read "Cleared at " alone, and the daemon had not read the branch again. `2a44d2e63` has the view wait for the commit the second run cleared. The run with `<scratch>/shots2` at that commit failed at that wait: the scene's way back held no round over the pass and no gate run, so the daemon read the inspection owed (`chain/step.ts#stepOwed`, G3) and never cleared. `5f62ba152` commits round 2 on the pass's commit and the gate's run on round 2's commit before the second run, and the run with `<scratch>/shots3` at that commit gave exit 0 and 164 screenshots. The two shots of the view `came-back-sheet` stand in `screenshots/`. No other view's scene changed in this phase.
- `agentory/config.json` holds no `Fast checks` key, so no run of it was taken.
