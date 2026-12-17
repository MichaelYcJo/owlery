# Phase 2: 1797364916-expected-spend-past-a-limit

## What this phase found

**The frame holds, as its correction rows correct it.** The crafter read the correction rows of `frame/plan.md` *Judgments of the run* first, then `frame/design.md`, `frame/plan.md`, `frame/questions.md` and `trail/phases/phase-1.md`, against HEAD `3946492c0`. H1 stands in `apps/desktop/src/shared/protocol-work-item.ts` as `WorkItem.expected` and `ExpectedPast`, and phase 1 left it absent where nothing passes. `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/renderer/index.html`, `STAGE_WORDS` of `apps/desktop/src/shared/stage-models.ts` and `WORK_ITEM_WORDS` of `apps/desktop/src/shared/budgets.ts` stand as G2, G6 and G12 name them. Each `from:` of the six operations on `docs/design.md` *Components and their states* and `docs/design.ko.md` *부분과 그 상태* stood once in its file (`grep -c -F`, executed). `agentory/follow-up.md` does not stand. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Row 14 of *Alternatives considered*, the full words and how each number is rounded.** The words of `apps/desktop/src/renderer/view/expected-spend.ts#expectedMark` read, for one budget in tokens: "Likely over budget. Each work item: expected 2,000 tokens, budget 1,500 tokens. Expected from the 3 cleared work items of this repository." A stage is named by its row in the Settings dialog, and its spend is one session's, as in "Review rounds: expected $1.10 a session, budget $0.50." The budgets follow in the order the daemon sent them, which is H1's order. Each amount is rounded up to the unit shown: tokens to a whole token, and dollars to a cent. The daemon sends the median unrounded, and rounding down or to the nearest could show an expected spend equal to the budget it passes. A token count is written by `tokenWords` of `apps/desktop/src/shared/inspection-sheet.ts`, the words the inspection sheet already uses. The names come from `STAGE_WORDS` and `WORK_ITEM_WORDS`. So the line, the sheet and the Settings dialog read one source each. `apps/desktop/test/view-expected-spend.test.ts` holds the words. Judged against `frame/design.md` S1 and S2, and `skills/core/SKILL.md` *The rule a mechanism is kept against* (a fact has one source).

**Row 17, the page's spellings that phase 3 selects.** The part is a `span` of class `expected` in the line's second row (`#inbox-lines button[data-work-item] .second .expected`), after the setup's part and before the badge. Where a budget is likely passed it holds the text "Likely over budget" (`EXPECTED_WORDS` of `apps/desktop/src/renderer/view/expected-spend.ts`), `role="img"`, and the full words in both `aria-label` and `title`. Otherwise it holds no text and no attribute, and `.line .expected:empty` is not laid out. A screen reader gets the full words by the same form the marks of a commit's line use (`apps/desktop/src/renderer/shared.ts#commitTail`). `apps/desktop/test/expected-spend-line.test.ts` reads that name in the page's accessibility tree. Reader: phase 3's builder.

**A gap of the frame, not filled: the line S12 describes does not fit its row.** The row "A line of the inbox" of `docs/design.md` says that the setup's words, the badge and the inspection's place never give way. It says the agent's words never go below `--line-says-least`, and that past that floor only the count of the decisions gives way, with its first number staying in view. The line ends in the inspection's place. This phase's operation adds that the words of a spend expected past a budget never give way either. S12 and the screenshot paragraph's operation put "Likely over budget" on the scene's line beside the agent's words, the count of the decisions, "Setup failed", the badge and the inspection's place, "on one line". The crafter set those parts on a line the built app drew, in `apps/desktop/test/decisions-and-questions.test.ts`'s case on a crowded line, at the window's size, and read the row in four runs:

- the issue's line, "2 decided, 1 reversed" and "Setup failed" with no badge, plus "Likely over budget": the agent's words stood at the floor and no higher (`expected 96 to be greater than 96`);
- the widest line the rule bounds, "12 decided, 3 reversed, word not committed" and "12 new", plus "Likely over budget": the count of the decisions took 0 px, where its first count takes 57.2 px (`expected 0 to be greater than or equal to 57.1953125`);
- the scene's shape, "2 decided, 1 reversed", "Setup failed", "Likely over budget" and "1 new": the count of the decisions took 0 px of the 52.0 px its first count takes (`expected 0 to be greater than or equal to 52.03125`);
- the same line, with that one assertion taken out: the inspection's place stood outside the row (`markInside`, `expected false to be true`).

So on the scene's line no part can give way without breaking a rule the row states. The build would have to choose which part yields, and the frame chooses no such thing. The choices in view: the new words give way, or are shorter; the floor `--line-says-least` is lower; the count of the decisions may go whole; the list is wider; or S12's scene leaves out "Setup failed" or the badge. Each changes a rule a person set, so the build took none. `apps/desktop/test/decisions-and-questions.test.ts` holds at HEAD as the base held it, as *Scope* item 7 planned. The case's changes in `b73b245e3`, `0644e8879`, `f0837ce23` and `234bfcc4c`, which held the new words, failed as the runs above show, and `2f3c32459` takes them back. The rule this phase wrote, that the new words never give way, has no case behind it (below). Phase 3's screenshot run meets the same line. Judged against `docs/design.md` *Components and their states*, the row "A line of the inbox", and `frame/design.md` S12. Reader: the orchestrator, who sends it to a framer before phase 3, and phase 3's builder.


**A departure from S10's *Verifiable how* cell: the window's half of S10 stands in `apps/desktop/test/view-expected-spend.test.ts`, not in `apps/desktop/test/view-line.test.ts`.** The cell names `view-line.test.ts`. The words are drawn from `expectedMark` alone, which `apps/desktop/src/renderer/view/line.ts` does not call, so the case that a work item with no `expected`, or a null one, draws no words stands beside the words' other cases. `view-line.test.ts`, already past the 800-line guide (G10), gains no case. Judged against `skills/implement/SKILL.md` *A new test starts from its group*. Reader: the proofer.

**Each new case was seen red against a break of the unit it holds, with `agentic mutate`.** In each command below, `<scratch>` is the crafter's scratch folder of this phase. `<logic> <file>` stands for `env -u CLAUDECODE bash -c 'for v in $(env | grep -oE "^(CLAUDE|ANTHROPIC|ORCA_)[A-Z0-9_]*"); do unset $v; done; node scripts/test-in-electron.mjs <file> --bail=1'`, and `<app> <file>` for the same with `OWLERY_BACKGROUND=1` before `node`. Each command was typed in `<root>/apps/desktop`.

The mutation claim of `apps/desktop/src/renderer/view/expected-spend.ts#expectedMark`, `#amountWords` and `#pastWords`, under `apps/desktop/test/view-expected-spend.test.ts`, with eleven mutants. They were: an empty `past` read as a statement; the cents rounded to the nearest; the small step under a whole cent dropped; the tokens not rounded up; the units swapped; the two names swapped; " a session" dropped; the singular dropped; the words "Likely over budget" dropped; the budgets reversed; and the count of budgets said in place of the count of work items.

```
agentic mutate src/renderer/view/expected-spend.ts --cwd . --tests "<logic> test/view-expected-spend.test.ts" --out "<scratch>/mutants-words" --replace 'if (!expected || expected.past.length === 0)' 'if (!expected)' --replace 'Math.ceil(amount * 100 - 1e-9)' 'Math.round(amount * 100)' --replace 'amount * 100 - 1e-9' 'amount * 100' --replace 'tokenWords(Math.ceil(amount))' 'tokenWords(amount)' --replace 'unit === "usd" ?' 'unit === "tokens" ?' --replace 'limit === "work-item" ? WORK_ITEM_WORDS' 'limit !== "work-item" ? WORK_ITEM_WORDS' --replace 'limit === "work-item" ? "" : " a session"' '""' --replace 'expected.from === 1 ? "work item" : "work items"' '"work items"' --replace 'return { text: EXPECTED_WORDS,' 'return { text: "",' --replace '...expected.past.map(' '...[...expected.past].reverse().map(' --replace 'String(expected.from)' 'String(expected.past.length)'
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (11.3s)
```

**Each seam the change touches was broken, and a case fails on each break.** The run took the calls of `apps/desktop/src/renderer/list.ts#listScreen` (in `lineElement`) under `apps/desktop/test/expected-spend-line.test.ts`, whose cases are "says Likely over budget on the line of a work item made through the form" and "takes the words away once the person raises the budget". The six breaks: the part left out of the row; its `role` not set; its `aria-label` not set; its `title` not set; the attributes set on a part with no words; and `expectedMark` given no statement in place of the work item. The baseline waited 1,132 s of its 1,299.7 s for the machine's slots, which other worktrees' runs held.

```
agentic mutate src/renderer/list.ts --cwd . --timeout 1500 --tests "<app> test/expected-spend-line.test.ts" --out "<scratch>/mutants-list" --replace '      over,' '' --replace 'over.setAttribute("role", "img");' '' --replace 'over.setAttribute("aria-label", expected.says);' '' --replace 'over.title = expected.says;' '' --replace 'if (expected.says !== "") {' 'if (true) {' --replace 'const expected = expectedMark(workItem);' 'const expected = expectedMark({});'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (1299.7s)
```

The style of `apps/desktop/src/renderer/index.html` that leaves an empty part out of the row's layout, taken out, fails the same file's second case on `shown`: an empty part laid out would still take the row's gap.

```
agentic mutate src/renderer/index.html --cwd . --timeout 1500 --tests "<app> test/expected-spend-line.test.ts" --out "<scratch>/mutants-html-empty" --replace '.line .expected:empty { display: none; }' ''
red: the cases failed against the mutation (exit 1) (6.6s)
```

The style's `flex: none`, which keeps the words whole where the row is short of room, has no case that fails when it is broken. The case written for it is the one the gap above takes back. Each of its two runs under `agentic mutate` ended on its baseline, with the break never written, and the gap gives each baseline's failing line:

```
agentic mutate src/renderer/index.html --cwd . --timeout 2400 --tests "<app> test/decisions-and-questions.test.ts" --out "<scratch>/mutants-html-flex-3" --replace '.line .expected { flex: none;' '.line .expected { flex: 0 1 auto; min-width: 0; overflow: hidden;'
no baseline: the cases fail against the file as it is (exit 1), so a failure under the mutation would say nothing about it. The break was never written (43.0s)
```

**The suite's runs of the phase**, each at `2f3c32459`, under the session's variables stripped as above. `<listed>` is the files `node apps/desktop/scripts/tests-reading.mjs` printed at the repository's top for the phase's paths, `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/renderer/index.html`, `apps/desktop/src/renderer/view/expected-spend.ts`, the two new test files, `docs/design.md` and `docs/design.ko.md`. Of the files it printed, 58 are built-app files, and six are of the lighter layers. To those six the run adds `test/view-line.test.ts`, which the *Verified by* cell names and the listing did not print, since no import of it reaches a path the phase changed. `apps/desktop/test/decisions-and-questions.test.ts`, which the cell names, is a built-app file the listing printed, and the batch below runs it.

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/tests-reading.test.ts test/themes.test.ts test/view-expected-spend.test.ts test/view-line.test.ts
 Test Files  7 passed (7)
```

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/expected-spend-line.test.ts
 Test Files  1 passed (1)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  51 passed | 7 skipped (58)
```

The 7 skipped files are the built-app files that start the app only where a variable of their own is set (`docs/testing.md` *The layers*). `pnpm run typecheck` in `<root>/apps/desktop` and `node scripts/documents-check.mjs` at `<root>` each exited 0 at the same commit. `agentory/config.json` declares no `Fast checks` key, so no run of it was owed.

The real path of the issue's *Done when* item, of S1 and of S8 is `apps/desktop/test/expected-spend-line.test.ts`, run in the batch and slowed above. It starts the built app, whose own daemon reads a run folder holding `ledger.jsonl`, `model-outcomes.jsonl` and `budgets.json`. It makes a work item through the "New work item" form and reads "Likely over budget" and the full words on its line, with the ledger holding no entry of that work item. It then raises the budget in the Settings dialog and reads the words go. It proves that the page draws what the daemon sends and takes it away at a change of the budgets. It proves nothing of how the row shares its width with the other parts, which the gap above leaves open.
