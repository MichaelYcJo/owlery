# Phase 2: 1797457423-stage-share-of-usage-window

## What this phase found

**The frame holds as written.** I checked it against the tree before the build. G7 of `frame/design.md` *Grounding* read true at `8e9663393`. `STAGE_COLUMNS` headed the stage lines in `apps/desktop/src/renderer/sheet.ts` and in `apps/desktop/src/daemon/github.ts`, and the grid `#back .back-chain` of `apps/desktop/src/renderer/index.html` held one flexible column and six sized to their content. `windowWords` and `shareWords` stood in `apps/desktop/src/shared/protocol-accounts.ts` as G7 gives them. `frame/plan.md` *Judgments of the run* holds no correction row. H2 was built as stated: the column "Limit used" after "Cost", its cell's words, the empty cell on a line of a stage that is no agent's turn and on a line the records alone name, and the one sentence under the sums. Judged against `frame/design.md` H2 and *Scope* item 4.

**`frame/plan.md` *Alternatives considered* row 8, taken: the words of the sentence under the sums.** The sentence reads "The limit used is how far each usage window of the stage's account rose while the stage ran, and every session under that account in that time adds to it." It says the two things H2 asks of it. It stands after the sentence on a converted cost, in the window's foot and in the body's block of sums, in the order the `to` of the `docs/design.md` *Components and their states* operation lists the sheet's parts. In the window it takes `--ink-muted`, as the sentence on a converted cost does. No program reads its words.

**`frame/plan.md` *Alternatives considered* row 10, taken: how the grid takes the eighth column.** The first build added a seventh column sized to its content. The app-layer case of the width of the sheet then failed in Register, in both appearances:

```
OWLERY_BACKGROUND=1 <scratch>/run-tests.sh test/inspection-sheet-view.test.ts
+   "register dark: the sheet 742 in 696",
```

`<scratch>` is this phase's scratch folder, and `<scratch>/run-tests.sh` runs `node scripts/test-in-electron.mjs` in `apps/desktop` with its arguments, with the session's variables unset. I added a measurement to that case for two runs and then took it out again. It showed the following at the window's size of 1440 by 900, on 2026-12-17:

- The grid of the sheet is 625 px wide.
- Register sets the facts in the fixed-width face. There a count of tokens took 101 px and "$0.28 converted" took 116 px.
- With a gap of 16 px between the columns, the cells and the gaps needed about 693 px with the stage's name at its narrowest.
- Worked out from those widths, the name column in Register had about 36 px before this phase.

So the grid is now `minmax(min-content, 1fr) repeat(7, auto)` with a gap of `--space-5` (12 px). Where the sheet has room, every column still takes its whole content. Where it does not, a caption, the cost's word "converted", the limit used and a stage's name wrap at their spaces. A model, a time and a count of tokens never wrap. With the case's data, which names the model `claude-opus-4-1`, the columns then filled the 625 px in every theme. The cost's word "converted" stood under its amount in each theme, and so did a part of the limit used. Judged against the case's rule that nothing of the sheet scrolls sideways, and against `docs/design.md` *Components and their states*, whose row of the inspection sheet says nothing of a wrap. Phase 3's shots of the views `finished` and `picked` show what a person sees, and the round reads them against that row.

**What the next phase needs.** A ledger entry's `windows` reaches the sheet through `StageLine.limitUsed`, which holds the cell's words, and through `Back.limitUsed`, which holds the sentence. Both live in `apps/desktop/src/shared/inspection-sheet.ts`. `limitUsedWords` there words the cell. For S12, the scene's entries need `windows` on the headless stages. One stage needs a rise of a whole percent or more, and another a rise below one. Their shots will show the gap of 12 px between the columns in every theme, and a wrap only where the scene's cells are wide.

**The documents' operations this phase writes.** They are the `add` operation on `docs/architecture.md` *Reading usage limits* and its `add` on `docs/architecture.ko.md` *사용량 읽기*, each set at the end of its section with the `check:` line the design gives. They are also the two `change` operations on `docs/design.md` *Components and their states* and their two on `docs/design.ko.md` *부분과 그 상태*. Each `to` stands as the design gives it. The operations on *A pull request that changes the window carries its screenshots* are phase 3's.

**Each new case, shown red.** I ran the mutants of `apps/desktop/src/shared/inspection-sheet.ts` against `test/inspection-sheet.test.ts`. They broke the words "under 1%", the comma between the windows, the usage panel's name of a window, the guard of a stage that is no agent's turn, the guard of an entry whose `windows` is null, the guard that the sentence needs a line that shows a limit used, the round's lines among the lines it reads, an outside line's empty cell, the column's word in `STAGE_COLUMNS`, and the sentence in `Back`:

```
agentic mutate src/shared/inspection-sheet.ts --replace 'return `${windowWords(window)} ${rise === "0%" ? "under 1%" : rise}`;' 'return `${windowWords(window)} ${rise}`;' --replace '    .join(", ");' '    .join(" ");' --replace 'return `${windowWords(window)} ${rise === "0%"' 'return `${String(window)} ${rise === "0%"' --replace 'limitUsed: noTurn || entry.windows === undefined' 'limitUsed: entry.windows === undefined' --replace 'limitUsed: noTurn || entry.windows === undefined || entry.windows === null ? null' 'limitUsed: noTurn || entry.windows === undefined ? null' --replace '.some((lines) => lines.some((line) => line.limitUsed !== null)) ? LIMIT_USED_SAYS : null;' '.some(() => true) ? LIMIT_USED_SAYS : null;' --replace 'const limitUsed = [before, ...rounds.map(({ stages }) => stages), after]' 'const limitUsed = [before, after]' --replace 'tokens: null, cost: null, limitUsed: null, kind' 'tokens: null, cost: null, limitUsed: "", kind' --replace '"Cost", "Limit used"] as const;' '"Cost"] as const;' --replace '    limitUsed,<newline>    refused: refusedOf' '    limitUsed: null,<newline>    refused: refusedOf' --tests "<scratch>/run-tests.sh test/inspection-sheet.test.ts --bail=1" --out <scratch>/mutants-sheet
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (8.4s)
```

`<newline>` stands for the line break the command held inside its last pair.

**Each seam the change touches, broken.** The seams are the reads of the new fields by the body and by the window. `apps/desktop/src/daemon/github.ts#stageRow` writes the cell, and `#backSection` writes the sentence. Both broke under `test/pull-request-sections.test.ts`, and the case "writes the head's sentences, each round's findings" failed on each:

```
agentic mutate src/daemon/github.ts --replace 'costText(line.cost), line.limitUsed ?? ""]);' 'costText(line.cost), ""]);' --replace ', ...(back.limitUsed === null ? [] : [back.limitUsed])];' '];' --tests "<scratch>/run-tests.sh test/pull-request-sections.test.ts --bail=1" --out <scratch>/mutants-github
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.0s)
```

`apps/desktop/src/renderer/sheet.ts#stageLine` draws the cell, and `#backParts` draws the sentence. Both broke under the app-layer case of `test/inspection-sheet-view.test.ts` whose title opens "shows in the column "Limit used"":

```
agentic mutate src/renderer/sheet.ts --replace 'part("limit-used", line.limitUsed ?? ""),' 'part("limit-used", ""),' --replace '...(back.limitUsed === null ? [] : [withCode("limit-used-says", back.limitUsed, "p")]), ' '' --timeout 580 --tests "env OWLERY_BACKGROUND=1 <scratch>/run-tests.sh test/inspection-sheet-view.test.ts --bail=1 -t shows.in.the.column" --out <scratch>/mutants-window-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.5s)
```

The grid's eighth column and the cell's face are the seam between `apps/desktop/src/renderer/index.html` and the cell. They broke under the same case. In the first call the break of the face survived. Night watch sets the facts in the window's own face, so the cell took the cost's face with or without its rule. Commit `707079baa` reads the cell's face in Register, where the facts take the fixed-width face, and the break then turned the case red:

```
agentic mutate src/renderer/index.html --replace 'minmax(min-content, 1fr) repeat(7, auto);' 'minmax(min-content, 1fr) repeat(6, auto);' --replace ':is(.time, .tokens, .cache, .cost, .limit-used) { font-family' ':is(.time, .tokens, .cache, .cost) { font-family' --timeout 580 --tests "env OWLERY_BACKGROUND=1 <scratch>/run-tests.sh test/inspection-sheet-view.test.ts --bail=1 -t shows.in.the.column" --out <scratch>/mutants-grid-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (145.1s)
```

Commit `34ed90ced` has that case open its view once the sidebar's line shows the inspection, and press the sheet's tab. Before that commit, the case found the sheet only after the case before it in the file had run, so the first call of `agentic mutate` over `sheet.ts` stopped on its baseline.

**The table's cases of the body, shown red.** Five files hold the body's table of the stages as text. They are `test/pull-request-sections.test.ts`, `test/pull-request-cases.ts` (read by `test/pull-request.test.ts`), `test/chain-handover.test.ts`, `test/chain-pull-request.test.ts` and `test/pr-check-body.test.ts`. Commits `22c3a191f` and `c76140a89` gave each its column of the limit used. Against the code before the phase they were seen red:

```
agentic red --from 8e9663393 --timeout 580 --tests "<scratch>/run-tests.sh test/chain-handover.test.ts test/chain-pull-request.test.ts test/pr-check-body.test.ts test/pull-request-sections.test.ts test/pull-request.test.ts" src/shared/inspection-sheet.ts src/daemon/github.ts
agentic red: red (exit 1 with the paths as 8e9663393 holds them, exit 0 at HEAD c76140a89; 0 of 2 paths did not stand at 8e9663393, and 0 files of HEAD's were taken out; 555.5s)
```

`test/view-inspection.test.ts` gives its built `StageLine` the new field `limitUsed: null`, which its type asks for, and asserts nothing new.

**The runs of the phase's set.** The listing is `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths: the four source files, the test files the phase first changed, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md` and `docs/design.ko.md`. It printed 237 files: 37 `logic`, 38 `process`, 72 `daemon`, 33 `pty` and 57 `app`. The three files that commit `c76140a89` changed are among them, and so are the tree-wide files `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts`.

- The 180 files of the first four layers ran at `707079baa` through the launcher, `node scripts/test-in-electron.mjs <files>` in `apps/desktop`. The run ended `Test Files  3 failed | 177 passed (180)`. The failures were `test/chain-handover.test.ts`, `test/chain-pull-request.test.ts` and `test/pr-check-body.test.ts`, each on a row of the body's table written without the new column.
- After `c76140a89`, `node scripts/test-in-electron.mjs test/chain-handover.test.ts test/chain-pull-request.test.ts test/pr-check-body.test.ts` ended `Test Files  3 passed (3)`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts` ended `Tests  6 passed (6)` on the tree that commit `22c3a191f` then took as it stood, before the two commits that changed only that file's new case.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts` ended `Tests  6 passed (6)` at `c76140a89`.
- The phase changes code the built app bundles, so the built-app files ran at `c76140a89` as `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`. It exited 1 and ended `Test Files  1 failed | 49 passed | 7 skipped (57)`. The failing file was `test/pane-links.test.ts`. Three of its cases waited for a terminal link under the pointer, and the window never showed one. That file reads a terminal pane's links, and this phase changed nothing it draws. Run alone at the same commit, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts` ended `Tests  9 passed (9)`. So it failed in one run of two. The skipped files are those phase 1's record names, whose cases are gated.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `c76140a89`.

**The `Fast checks` key.** `agentory/config.json` holds no `Fast checks` key, so no command ran over the tree for it.
