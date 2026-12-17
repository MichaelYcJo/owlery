# Review round 2: 1797457423-stage-share-of-usage-window

```iadd
target: 06d1d9c57, fixes ce6624cb3..6252a2430
```

This is a verifying round. It opened round 1's record first, then the fix diff (`6252a2430`: two lines, `docs/design.md:464` and `docs/design.ko.md:464`), the fold of the frame (`22446e95a`) and the code the new sentences describe. No fact of round 1 is carried as a verdict: the sentences were read again at HEAD against `STAGE_COLUMNS` and the sheet's style. The round read issue #1101 only as far as round 1 had it, since the fix diff holds no code.

## Findings

None. The fix diff adds no unit of code, and the two sentences it writes hold against the code, as the confirmations below state.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the `to` of each `change` operation is written whole, and the two lines of the diff are the only change outside the records. The English row at `docs/design.md:464` lists the eight columns with "its cost and the limit it used", and the Korean row at `docs/design.ko.md:464` lists "비용, 쓴 한도". `STAGE_COLUMNS` (`apps/desktop/src/shared/inspection-sheet.ts:40`) holds eight words and ends at "Limit used", so the row no longer contradicts the sheet's row. The class was covered: the sentence stood at line 464 of each edition alone in round 1's search, the fix pass read the same two searches again, and `git diff 6252a2430^ 6252a2430 --stat` shows no other file. The frame's `from` of each operation names the sentence round 1 found, and the `to` equals the tree's text, read by `grep -o "A stage stands as its name.\{0,700\}" docs/design.md` and the Korean twin. `node scripts/documents-check.mjs` exits 0 at HEAD.

What holds: the wrap the new sentences state is the wrap the style gives. `apps/desktop/src/renderer/index.html:533-538` sets the grid `minmax(min-content, 1fr) repeat(7, auto)`, so the name's column gives way to its widest word and wraps at its spaces, and the captions carry no `white-space` rule, so they wrap. `index.html:552-553` sets `white-space: nowrap` on `.model`, `.time`, `.tokens` and `.cache`, which are the model, the time and the two counts. The cost cell appends its word "converted" after a space (`apps/desktop/src/renderer/sheet.ts:217`) and the limit used is one text cell with no nowrap rule (`sheet.ts:227`), so both wrap at their spaces. The row says nothing of the "Ended" column, which wraps the same way; that is the row's silence and no wrong sentence.

What holds: the fold of the frame reads against the tree. The `change` operations in `frame/design.md` `## Rule changes` carry the same `to` as the two documents. Round 1's two nits are corrected: G10 now names `apps/desktop/test/chain-roles.ts`, where `chainEntry` stands, and row 10 of *Alternatives considered* names the eighth column. Each stands with a correction row in *Judgments of the run* that opens with the correction row's words, so no row says a frame sentence no longer holds in other words.

What matched: whether the two-line change reaches what the crafter's unrun files read. `node apps/desktop/scripts/tests-reading.mjs docs/design.md docs/design.ko.md` names `apps/desktop/test/themes.test.ts` and `apps/desktop/test/tests-reading.test.ts`, through `SUITE_READERS` of `scripts/suite-reads.mjs:28-29`. `themes.test.ts` reads both editions only through `tokenTables` (`apps/desktop/test/themes.test.ts:116-131`), which takes a line that starts with a token row ``| `--``, and each changed line starts "| A row of" or "| 기록 목록", so the case reads neither. `tests-reading.test.ts` hands the path `docs/design.md` to the listing as a name and opens no sentence of it (`tests-reading.test.ts:68,100,154`). So the timeout of `tests-reading.test.ts` at a load of 8 to 16 is a speed failure of that file under load and no result about the change, and the three app-layer files the runner could not start read the built app and no document sentence, which `docs/design.md` is not a reader of. The round reads the crafter's account of that timeout as a claim, and the broad gate is the orchestrator's.

What matched: whether what worked before still works. The diff changes no code, so no seam of `skills/code-review/SKILL.md` *Probes and regression tests* is touched and no break is owed.

One subject: `apps/desktop/src/renderer/index.html` is the window's page, its markup and its style with no logic, listed in `EXCEPTIONS` of `scripts/file-sizes.mjs`, and the notice names it for the one rule line round 1 judged; the fix diff does not touch it.

One subject: `apps/desktop/test/screenshots-views.ts` holds how the screenshot run brings each view to the front and waits for it, and the notice names it for round 1's list of waited cells; the fix diff does not touch it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line, so no case is a candidate to judge. Nothing is left open by this round: what comes due is the orchestrator's runs on the real path (phase 1's and the daemon's ledger lines named in `gaps.md`), then its broad run, and then the inspector's spawn.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck, and so whether `tests-reading.test.ts` and the three app-layer files pass off a loaded machine, which no agent runs (contract rule 2). | the broad gate | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/tests-reading.mjs docs/design.md docs/design.ko.md` | printed `themes.test.ts` and `tests-reading.test.ts` and no app-layer file, so the three app-layer files stand outside what the two documents reach; the read of each is above. |
| `node scripts/documents-check.mjs` | exit 0. |
