# Phase 1: 1797232019-the-typed-runs-bar-names-a-full-stop-as-the-sentences-own

## What this phase found

**The frame holds as written, and each `chosen` row and handover was built as stated.** G1 to G9 of `frame/design.md` read true at HEAD: the three bars are composed in `apps/desktop/test/editor-korean.ts` (the two editors' runs, through `korean-file-edit.ts` and `editor-typed.test.ts`) and in `apps/desktop/test/korean-pane.ts` (the terminal pane's run); the fixture has no character beyond those G3 lists. Judged against `frame/design.md` *Grounding* and `frame/plan.md` *Alternatives considered*; `frame/plan.md` *Judgments of the run* holds no correction row.

**A gap of H1, filled.** H1 says that a run of other characters stands as it is and that each character outside the letters and digits, other than a space and a full stop, reads `the character U+<hex>` in the received part, and does not say how a nameless character joins the run beside it. Joined with no separator, `글,` would read `글the character U+002C`. Taken: such a character is a part of its own, so it reads `글, then the character U+002C`, the joiner every other part takes. `saidText` of `apps/desktop/test/korean-said.ts` builds the parts in that way for the line's text as well, where no nameless character can stand, since `saidLine` throws first (A8). The person who types a run at a macOS Korean input source reads the received part (Q1 of `frame/questions.md`).

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- How the received part stays current: the run shows the bar at once, then looks at the receiver's file every 150 ms (`LOOK_MS` of `korean-pane.ts`) and puts the bar up again only where its text changed. The wait's end stops the looks and awaits the one in flight, so no change lands after it (A6). The grounds are the row's own: no person, program or later phase breaks on the interval, and A5 and A6 hold the result.
- The window's editor's item for a save while composing keeps rewriting an ending's instruction from its first `, then `: H1 adds no `, then ` to an ending's instruction (G6), the ending items are unchanged, and `korean-file-edit-run.test.ts` still pins the item's text.

**Places that state a bar's wording outside G7's search.** `git grep` over the tree for `keys:`, `press Enter`, `Click the terminal`, `shows nothing`, `barText`, `barFor` and `barOf` found, outside the test helpers G7 names, no document, script or comment that states a bar's wording. `docs/roadmap.md`'s row of release 0.7.0 says that the owner's run left a full stop nobody typed because the bar read it as the sentence's own; it is a dated account of that run and no statement of the bar, so it stays. In the helpers the cases that pinned the old wording were rewritten: `korean-pane.test.ts` (the pane's bar), `editor-korean.test.ts` (the editors' instruction and `barOf`) and `korean-file-edit-run.test.ts` (`barFor`). The instruction of the Hanja conversion and of the endings (`HANJA`, `endingItems`) name no character a sentence can swallow (G6) and keep their wording. This is a sample over the keywords named, since the bar's wording has no listing that is whole.

**Files under `apps/desktop/test` past no guide.** `korean-pane.ts` grew from 477 to 526 lines and holds the pane's case and its typed run, as before; the new module `korean-said.ts` holds one judgment, how a line is told. The limit and the guide are `scripts/file-sizes.mjs`'s; `test/file-sizes.test.ts` is in the set run below.

**Mutation claims.** Each is the command as typed and the last line it printed.

```
agentic mutate apps/desktop/test/korean-said.ts --replace <8 pairs: the word for a space; the word for a full stop; the name of the . key; the order check; the throw; the digits of a code point; its case; the join of a run of keys> --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/korean-said.test.ts --bail 1'"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

```
agentic mutate apps/desktop/test/korean-pane.ts --replace <7 pairs: nothing yet; the closing words of the bar; the cut at the Return; the guard after the wait; the guard of an unchanged bar; the first look; the said text of what arrived> --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/korean-pane.test.ts --bail 1'"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (21.6s)
```

```
agentic mutate apps/desktop/test/editor-korean.ts --replace <the instruction of a line item written bare again> --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/editor-korean.test.ts test/korean-file-edit-run.test.ts --bail 1'"
red: the cases failed against the mutation (exit 1) (1.9s)
```

The first run of the second batch had the first-look mutant stay green until the case was changed to look at the bar before the first interval had passed; the case was committed with that change, and the batch above ran after it.

**Suites, run in `apps/desktop` under the commands of the phase's *Verified by* cell.** `pnpm run typecheck`: exit 0. The files `node apps/desktop/scripts/tests-reading.mjs` printed for the changed test paths (`korean-said.ts`, `korean-pane.ts`, `editor-korean.ts`, and the four test files the phase changed or added) are 29: `node scripts/test-in-electron.mjs <those files> test/records-place-workflow-text.test.ts` after the version move: 26 files passed, 4 skipped (the cases that need a typed run's or the measurement's variable), 291 cases passed, 5 skipped. `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts test/korean-file-edit.test.ts test/editor-typed.test.ts`: 2 files passed, 1 skipped, 42 cases passed, 3 skipped. The listing for `apps/desktop/package.json` names every built-app file, since the version file is an input of `test:app`; the phase ran the listing for the changed test paths and, for the two version files, `test/records-place-workflow-text.test.ts` and `test/citations.test.ts`, the files `node apps/desktop/scripts/tests-reading.mjs .github/workflows/owlery-inspection.yml` printed. The built-app files the version move alone would name are the orchestrator's broad gate, not this phase's.

**The run on the real path.** A1, A2, A3 and A5 on a person's `korean:typed` and `editors:typed` at a macOS Korean input source is the person's run, Q1 of `frame/questions.md`; `gaps.md` holds it as not verified.
