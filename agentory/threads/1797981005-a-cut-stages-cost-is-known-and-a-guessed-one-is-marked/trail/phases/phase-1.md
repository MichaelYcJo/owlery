# Phase 1: 1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked

## What this phase found

**For the next phase.** `apps/desktop/src/shared/guessed-cost.ts#guessWords` takes the usages of one sum and the surface's own way to word an amount. Its caller leaves out each usage that reported no cost, because a usage with none would make a sum of guesses read as a part of one. The module holds no words of a mean yet: H2's `(a guess counted in it)` has its first reader in phase 2. `StageCost` holds `guessed` as a boolean, and each surface adds the words.

**Rule texts split between phases.** The sentence on a stopped stage in the item of `docs/product.md` *The inspection*, and the words "the sentence on a stopped stage's cost" in the item of `docs/design.md` *Components and their states*, are not written, in either edition, because no surface shows either before phase 3. Phase 3 adds each to the text this phase wrote. The first item of `docs/architecture.md` *Agent adapters* is written whole, as the phase's row of the plan gives it. Its "every surface that says a cost, or a sum or a mean that counts it" holds for the ledger, the sheet, the body and the export at this phase's end, and for the prompts, the record of the models, a budget's sentences and an account's refresh once phase 2 closes.

**A frame statement that disagrees with S1.** The item of `docs/architecture.md` *Measure before building* says that a cost "for which Claude Code names no price table is marked as a guess". S1 marks a cost whose table is named `unknown`, and marks none where the CLI names no table, as an older one does. The code holds S1, and the text is written as the frame gives it, in both editions. The frame's reader decides on the wording.

**The shots.** The plan asks for the shots of the finished work item's sheet. The view `finished` ends above round 2's line, so its shot shows no guess. The view `picked`, the same sheet scrolled to round 1, shows round 2's `$0.28 converted (a guess)`, so `screenshots/` holds that view in both appearances. No shot reaches the sum or the sentence on a guess under the stages. `apps/desktop/test/inspection-sheet-view.test.ts` reads both in the built app, and the view `finished` waits until the sentence stands. The view's scrolling was left as it is, since the spawn asked for no change of the run beyond what the view needs.

**The set of test files.** `tests-reading.mjs` printed 358 of the suite's 685 test files for the paths of `01281f7d4`, most of them through `apps/desktop/src/shared/protocol-ledger.ts` and the daemon's modules. The spawn asked for narrow runs, so the phase ran the files among them that read a usage, a cost, the sheet or the page's own file, with the files that read the tree as text. `gaps.md` names the rest. The runs were `node scripts/test-in-electron.mjs` in `apps/desktop`, which is the runner of both suites the plan names.

**The fixture.** `apps/desktop/test/fixtures/claude-unpriced-result.jsonl` is the `result` line that Claude Code 2.1.356 printed against `apps/desktop/test/model-stand-in.ts`, launched on the invented model `owl-unknown` with a home, a config folder and a key made for the run. Its session's id, its own id and its time are replaced.

Each case this phase adds or changes in the layers `logic` and `process` was seen red against the code before the change. `apps/desktop/src/shared/guessed-cost.ts` did not stand there, and no case imports it:

```
agentic red --from fa03dcaa1 --timeout 900 --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/ledger.test.ts test/session-resume.test.ts test/inspection-sheet.test.ts test/pull-request-sections.test.ts test/ledger-export.test.ts test/claude-streams.test.ts" apps/desktop/src
agentic red: red (exit 1 with the paths as fa03dcaa1 holds them, exit 0 at HEAD 935e6e5fe; 0 of 1 paths did not stand at fa03dcaa1, and 1 files of HEAD's were taken out; 5.9s)
```

The case that says no word of a guess where no cost is one was seen red with only the guard it names removed, at the cell, the sums and the sentence. A first form of it stayed green with every cell marked, so it now reads each cell and each sum:

```
agentic mutate apps/desktop/src/shared/inspection-sheet.ts --replace 'usage?.guessed === true) ? GUESS_SAYS : null' 'usage !== null) ? GUESS_SAYS : null' --replace 'guessed: usage.guessed === true }' 'guessed: true }' --replace 'const guess = guessWords(usages, costWords);' 'const guess = GUESS_WORDS;' --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/inspection-sheet.test.ts -t 'says no word of it where no cost is one'" --timeout 900 --out <scratch>/m-none2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (24.7s)
```

The mutants of each unit follow, in the order words, sheet, sums, ledger, adapter, body and window. `<runner>` is `env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs`, and `<scratch>` the phase's scratch folder. The body's break is the seam `apps/desktop/src/daemon/github.ts#backBlocks`, which the export reads too, and a case of each failed on it:

```
agentic mutate apps/desktop/src/shared/guessed-cost.ts --replace '  if (guessed.length === 0) return null;' '' --replace '  if (guessed.length === usages.length) return GUESS_WORDS;' '' --replace 'guessed.length === usages.length' 'guessed.length > 0' --replace 'return `(${amount(guessed.reduce(' 'return `(${amount(usages.reduce(' --tests "<runner> test/inspection-sheet.test.ts --bail=1" --timeout 1800 --out <scratch>/m-words
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.7s)
```

```
agentic mutate apps/desktop/src/shared/inspection-sheet.ts --replace '...(cost.guessed ? [GUESS_WORDS] : [])' '' --replace 'guessed: usage.guessed === true }' 'guessed: false }' --replace 'const guess = guessWords(usages, costWords);' 'const guess = null;' --replace 'usage?.guessed === true) ? GUESS_SAYS : null' 'usage?.guessed === true) ? null : null' --replace 'usage?.guessed === true) ? GUESS_SAYS : null' 'usage !== null) ? GUESS_SAYS : null' --tests "<runner> test/inspection-sheet.test.ts --bail=1" --timeout 1800 --out <scratch>/m-sheet
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (10.3s)
```

```
agentic mutate apps/desktop/src/daemon/usage-sums.ts --replace '...(usages.some((usage) => usage.guessed === true) ? { guessed: true as const } : {}), ' '' --replace 'usages.some((usage) => usage.guessed === true)' 'usages.every((usage) => usage.guessed === true)' --replace '...(whole.guessed === true ? { guessed: true as const } : {}), ' '' --replace 'whole.guessed === true ?' '(whole.guessed ?? earlier.guessed) === true ?' --tests "<runner> test/session-resume.test.ts --bail=1" --timeout 1800 --out <scratch>/m-sums
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (24.9s)
```

```
agentic mutate apps/desktop/src/daemon/ledger.ts --replace '  if (value.guessed !== undefined && value.guessed !== true) return undefined;' '' --replace '...(value.guessed === true ? { guessed: true as const } : {}), ' '' --tests "<runner> test/ledger.test.ts --bail=1" --timeout 1800 --out <scratch>/m-ledger
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.7s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace '...(costUsd !== null && unpriced ? { guessed: true as const } : {}),' '' --replace 'costUsd !== null && unpriced' 'unpriced' --replace 'Object.values(models ?? {}).some(' 'Object.values(models ?? {}).every(' --replace '?.costBasis === "unknown"' '?.costBasis !== "list"' --tests "<runner> test/claude-streams.test.ts --bail=1" --timeout 1800 --out <scratch>/m-adapter
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (23.3s)
```

```
agentic mutate apps/desktop/src/daemon/github.ts --replace '...(back.guessed === null ? [] : [back.guessed]), ' '' --tests "<runner> test/pull-request-sections.test.ts test/ledger-export.test.ts" --timeout 1800 --out <scratch>/m-body
red: the cases failed against the mutation (exit 1) (3.9s)
```

```
agentic mutate apps/desktop/src/renderer/sheet.ts --replace ', ...(line.cost.guessed ? [" ", part("guessed", GUESS_WORDS)] : [])' '' --replace '...(back.guessed === null ? [] : [withCode("guessed-says", back.guessed, "p")]), ' '' --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t 'holds the sheet within its box'" --timeout 2400 --out <scratch>/m-view
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.5s)
```

```
agentic mutate apps/desktop/src/renderer/index.html --replace '.cost :is(.converted, .guessed) {' '.cost .converted {' --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts -t 'holds the sheet within its box'" --timeout 2400 --out <scratch>/m-css
red: the cases failed against the mutation (exit 1) (14.1s)
```
