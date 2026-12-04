# Phase 2: 1796339494-nobody-sees-which-model-each-stage-ran-on

## What this phase found

**The frame held.** Each coordinate of `frame/design.md` *Grounding* assumptions 5, 6 and 7 that the build touched stood as stated at the head the build began on (read): `STAGE_COLUMNS` is read by `renderer/shared.ts` and `daemon/github.ts` alone besides the tests, and the old shape of the session's fact stood in the ten lines the plan's search named.

**Where the cell's words are decided.** `inspection-sheet.ts#modelText` holds them (H3): the `MODEL_WORDS` word for a choice of `MODEL_CHOICES`, the model's own text for any other string, an empty string for null. The window (`renderer/shared.ts#stageLine`) and the body (`daemon/github.ts#stageRow`) both call it, so the two views cannot differ. `inspection-sheet.ts` now imports `shared/stage-models.ts`, a module of `shared/` that imports nothing of the daemon or the renderer, so the sheet's rule of reading no file and no clock holds.

**The window's grid.** `index.html` sets the stage grid to one flexible column and six columns of their content's width, and right-aligns the cells from the fourth on, so "Model" and "Ended" stay left-aligned beside the name. At Register's wider face the name column wraps a long name ("Fix pass on round 1" breaks onto two lines in `register-light-finished.png`); `night-watch-dark-finished.png` and `desk-light-picked.png` keep it on one line; the other shots were not read for it. The wrap is the flexible column giving way as designed, and it is not a defect of the work; the proofer reads the shot.

**Left to the build, taken: which agent stage of the finished scene names a model and no session.** The fix pass (the second of `FINISHED_STAGES`), on `sonnet` (`screenshots-scene.ts#PANE_MODEL`). `ranAs` gives an agent's stage with no session an entry with the model and nothing else of a session, and keeps its usage, so the converted-cost count of the view `finished` stays at four. The bundle's workflow names `opus` for each other agent stage, so the column shows two words, Opus and Sonnet, and the gate's empty cell. Who reads it: the proofer, in the shots; no other person, program or later phase reads the choice.

**Tests that pinned the old shape and moved with it.** `pull-request.test.ts`, `chain-pull-request.test.ts` and `pr-check-body.test.ts` pin the body's table, so each gained the header word and one cell. `pr-check-body.test.ts` and `chain-pull-request.test.ts` were found by the first full run of `test`, which failed in those two files and no other; the plan's search names no table text, only `session.model`. `inspection-sheet-view.test.ts` read the old second-row sentence ", on <model>" and now reads the sentence without it and the cell of the model column.

**Cases and how each was shown red.** After the commit `451a245b` the source of its parent (`git checkout 451a245b~1 -- apps/desktop/src`, then restored from `451a245b`) failed 16 cases in the five files that read the sheet: `inspection-sheet.test.ts` (4, among them the new case on the model on each line and in the cell), `view-inspection.test.ts` (1, the session's sentence), `pull-request.test.ts` (9), `chain-pull-request.test.ts` (1) and `pr-check-body.test.ts` (1). The page-level cases (the model column's cells read from the page in the views `finished` and `lapsed`, and the cell in `inspection-sheet-view.test.ts`) were not run against the old source; the mutants below stand for the logic units, and the screenshot run read the page.

| File | Mutants | Result |
|---|---|---|
| `src/shared/inspection-sheet.ts`, run by `test/inspection-sheet.test.ts` and `test/pull-request.test.ts` | 5: the line's model as null, the alias word dropped, a null model worded `none`, an outside line with a model, `STAGE_COLUMNS` without "Model" | 5 red, 0 survived |
| `src/daemon/github.ts`, run by `test/pull-request.test.ts` | 2: the model cell empty, the model cell after "Ended" | 2 red, 0 survived |
| `src/renderer/view/inspection.ts`, run by `test/view-inspection.test.ts` | 1: the session's sentence ending ", on x" | red |

Each `agentic mutate` run passed `--tests` as `sh heavy.sh pnpm --filter @owlery/desktop run test <files> --bail 1`. `renderer/shared.ts#stageLine` and the `index.html` rules are not reached by a logic or process case; the built-app run reads them: the views `finished`, `picked` and `lapsed` of `screenshots-views.ts` wait on the column's captions, on each agent stage's cell and on the empty cell of each line of the lapsed view, and no mutant was run over them.

**The absence search of the plan.** `grep -rnE "session\.model|session: \{[^}]*model" apps/desktop/src apps/desktop/test` printed nothing at the phase's close (executed, exit 1). It printed the ten lines the plan counts before the phase.

**The promise of #419 on the real path.** `pnpm --filter @owlery/desktop run screenshots` with `OWLERY_SCREENSHOT_THEMES=all` ran the built app on the scene and passed its waits: in `finished`, each `#back .stages .columns` row opens with "Stage", "Model", "Ended", each of Round 1, Fix pass on round 1, Round 2, Broad gate and Inspector holds its cell (Opus, Sonnet, Opus, empty, Opus), and the fix pass's second row holds no "Session"; in `picked`, round 1's session sentence has no model clause and its cell reads Opus; in `lapsed`, every line's cell is empty. `test:app` passed (25 files, 277 cases).

**The rows of `docs/design.md` and `docs/design.ko.md`.** The row "The inspection sheet" of *Components and their states* names the column and the model's words, and says the second row never names the model; the row of a list of records names the stage's cells with the model second and the session's sentence without the model; the paragraph on the views of the finished and the lapsed work item names the fix pass's entry as a pane's. All three are written in both editions. `docs/architecture.md` and `docs/iadd.md` stay for phase 3 and the settle, which the *Rule changes* of `frame/design.md` states.

**Files past the guide.** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` names `daemon.ts` (phase 1's one line) and `renderer/index.html`, which grew by one line: the stylesheet of the whole window stands there, and the added rule is one more cell of the sheet's grid beside its sisters, so the file still holds one subject.

**For phase 3.** Nothing of this phase's changes the record of cleared work items. The finished scene's ledger entries gained no outcome line, and `model-outcomes.jsonl` stands apart from them.
