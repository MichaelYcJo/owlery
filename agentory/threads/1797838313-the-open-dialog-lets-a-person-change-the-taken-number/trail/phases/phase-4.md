# Phase 4: 1797838313-the-open-dialog-lets-a-person-change-the-taken-number

## What this phase found

**What the round reads of the screenshot run.** The scene stores two open releases of the scene repository beside the four it stored, both on the remote `upstream` that the repository does not hold, so each read of their closes fails at the fetch with the same git words as the open 0.2.1's, and neither holds a milestone, so no read of one calls `gh` (G9 of `frame/design.md`). They stand in `apps/desktop/test/screenshots-scene.ts` as `WAITING_RELEASE` and `KEPT_RELEASE`:

- 0.4.1, planned as 0.3.1 on `release/v0.3.1`, whose merge the person kept and whose `numberTaken` holds the orchestrator's proposal with grounds that hold a backtick and no word. Its row says the number the orchestrator proposed with the grounds as code, and offers the field, the press and the hint of the wait (view `release-number`).
- 0.3.2, whose merge Owlery holds (`releaseMergeWords("owlery", "main")`) and whose `numberTaken` holds no proposal and the daemon's sentence `NUMBER_SAYS.unread`, which quotes a line with a backtick. Its row says that sentence alone and offers no field (view `release-number-kept`).

The two stand between the closing 0.2.0 and the open 0.2.1, so the releases have the ids 3 and 4, the open 0.2.1 the id 5 and the closed 0.3.0 the id 6. The first run put them after the closed 0.3.0 and the second before it, after the open 0.2.1, and the two views drew identical bytes both times: the list of the releases is scrolled to its end in each view, and what stood after the two rows fitted the list, so the browser clamped both scrolls to one place. The run's own check that every shot differs (`apps/desktop/test/screenshots.test.ts`, the count of distinct hashes) refused both runs with `expected 190 to be 192`. The tall row of the open 0.2.1 after them leaves each view a list that scrolls.

The views wait for what the row holds before the shot: the row's start and end, the field's value, the press's label, the hint's words and the refusal's hidden mark for `release-number`; the row's end and no field of the word for `release-number-kept`. The view `release` now waits for six rows and the counts of enabled buttons `"0,2,1,0,3,2"`, which are the two waits phase 3 changed, and it scrolls to the open 0.2.1 at the list's fifth place.

**What the shots show, read at `e9896ae23`.** The six files are `night-watch-dark-release.png`, `night-watch-dark-release-number.png`, `night-watch-dark-release-number-kept.png` and the three of the light appearance, under the work item's `screenshots/`, with the names `docs/design.md` gives a shot (`<theme>-<appearance>-<view>`). Opened and read, in both appearances:

- `release-number`: the row of 0.4.1 says "The release takes 0.4.1, planned as 0.3.1, the number the orchestrator proposed on these grounds:" and the grounds in the fixed-width face, with the backticks of `0.3.x` as written; under it the field holds 0.4.1, the quiet press "Take this number" stands at its right, and the hint says "The close waits for your word on the number, and goes on with the number you take here." No refusal shows.
- `release-number-kept`: the row of 0.3.2 says "The orchestrator's answer gives no number, so the release keeps its planned number 0.3.2:" and the quoted line in the fixed-width face with its backticks as written, and holds no field and no press. The row of 0.2.1 under it holds the field and the hint "Owlery takes the number you give here at the release's close, and asks the orchestrator for none."
- `release`: the row of 0.2.1 now holds that field, press and hint after its sentence and before its milestone's two "Hand over" presses.

Two things the shots show that no phase changed. The close's sentence of the row is the fetch's failure, since the scene's remote does not exist, so the sentence of the wait, `NUMBER_SAYS.waitsForWord`, is never drawn in a shot: the daemon's cases of phase 2 hold it. And the list's scrollbar stands over the right edge of each press that ends a row, "Take this number" and "Hand over" alike.

**One thing the shot of the grounds showed in the text of phase 3.** `numberSays` writes a full stop after the grounds' code span, so grounds that end with a full stop draw as `...moves.` and then `.`. The scene's grounds end with no full stop, so the shots show none. A daemon's grounds that end with one draw two. This phase changed no code of the window; the round reads it.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.** The versions, ids and milestones of the releases the scene adds (the row on them): 0.4.1 and 0.3.2, with no milestone, ids 3 and 4, since the dialog's typed version 0.4.0 of the view `release` and the proposal's 0.4.0 must stay free of another kept release's number (`frame/design.md` W6), and no other program reads them. How the view `release` counts the rows: by `RELEASE_ROWS.length`, so a row the scene adds changes one list.

**Decisions.**

- The kept release's merge is Owlery's. `frame/design.md` V1 asks for a release that kept its planned number with the sentence of why and names no merge. A release whose merge the person kept would wait for the word and show the field of the first view again, and Owlery's merge shows the row without a field, the form `docs/design.md` gives for a release that takes no word. Judged against `frame/design.md` V1 and R2.
- The operations of *Rule changes* on *A pull request that changes the window carries its screenshots* are applied to `docs/design.md` and `docs/design.ko.md`, one `from` found once in each, and `node scripts/documents-check.mjs` passed afterwards. Judged against `frame/design.md` D1.
- No move of the version, as the spawn says and `frame/plan.md` *Operational impact* states. The changelog fragment holds no `### Process changes` table, since the work changes no rule of the way of working.
- `user-flow.md` is not written in this phase: `frame/design.md` *User flow* owes it, and it is written once the rounds end, from the code at HEAD, when the orchestrator resumes or spawns a crafter for it.

**Cases changed.** `apps/desktop/test/screenshot-command.test.ts` lists the two views after `release` in each appearance, and its counts of shots and the places of the last of the other views move by twelve, which is the two views for each of the three themes and two appearances.

**Commands.** Each ran in `apps/desktop` unless it says otherwise, and `<scratch>` stands for the builder's scratch directory. The screenshot run ran three times: the first two stopped at the identical shots above, the third passed at `e9896ae23` and wrote 192 files, of which six are committed.

```
OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots
      Tests  1 passed (1)
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/screenshot-command.test.ts
      Tests  32 passed (32)
pnpm run typecheck
tsc --noEmit  (exit 0)
node scripts/documents-check.mjs  (at the repository's top)
The documents' leg passed: 8 documents, each with its Korean twin.
node scripts/file-sizes-notice.mjs --grew origin/release/next  (at the repository's top)
apps/desktop/src/renderer/index.html: 2077 lines, past the guide of 800, and 2072 at the merge base with origin/release/next.
```

`node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths printed `apps/desktop/test/citations.test.ts`, `apps/desktop/test/file-sizes.test.ts`, `apps/desktop/test/screenshot-command.test.ts` and `apps/desktop/test/screenshots.test.ts`, which are the four files of the set. The suites of phase 1 were not run again in this phase, since it changed no path of theirs. The repository declares no `Fast checks` key and no lint or format tool, so neither ran. The cases of the layer `app` other than `test/screenshots.test.ts`, and the whole suite, are the broad run's (`gaps.md`).

**Mutation claims.** The views and the scene are fixtures and no unit that adds behaviour. The one case the phase changes that can fail on its own, the list of the views in `apps/desktop/test/screenshot-command.test.ts`, is red under the break of the list of views that drops the second view:

```
agentic mutate apps/desktop/test/screenshots.ts --replace '"release-number", "release-number-kept", "settle"' '"release-number", "settle"' --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mutants-views
red: the cases failed against the mutation (exit 1) (2.4s)
```

The waits of the two new views and of the view `release` are held by the screenshot run, which failed in its first two runs at the check of distinct shots and passed in the third; no break of a wait was run, since a wait that never held would time the run out and no view's shot would stand.
