# Phase 2: 1796195988-the-form-decides-for-the-person-what-create-does

## What this phase found

**The frame held.** Each path and unit `frame/plan.md` *Technical context* names for this phase stood as read, and the build kept each `chosen` row. The statements of `frame/design.md` that phase 1 narrowed (H1 and S7) hold as folded. No `chosen` row or handover was left unkept.

**Choices taken from `left to the build` rows.**
- Which themes draw the question, the box and the Settings field differently: the build judged none could be skipped without a look, so the run took all three themes, and the proofer reads 18 shots in `screenshots/`. The three themes are variable blocks in `apps/desktop/src/renderer/themes.css` and the new parts use the tokens their neighbours use, so the shots differ in colour and face only. `executed`: the shots of Night watch, Register and Desk were opened; each draws the question with its sentence and the unchecked box, the remembered form with both sentences and no box, and the Settings field between "Open files in" and the stages.
- The names of the new views: `pick-asks` and `pick-remembered` take the place of `hand-over` in `apps/desktop/test/screenshots.ts`. `docs/design.md` lists views by their words, so the names are no reader's but the suite's.
- The channels were taken as phase 1 left them: the dialog reads the choice with `window.owlery.createChoice()` at each opening, and a Save keeps it with `window.owlery.saveCreateChoice(string | null)`.

**Gaps of the frame, filled.** The proofer reads each.
- The words of the dialog's refusal where a keep fails. S6 asks for the refusal line and gives no words. The build took `SETTINGS_KEEP_FAILED` of `apps/desktop/src/renderer/view/create-choice.ts`: `Owlery could not keep the choice of "Open, with one issue picked".`
- The order of a Save's keeps. The frame says a failed keep stays open and says nothing of the editor. The build keeps the editor first, then the choice, and sends the stages' requests only after both are kept. A refused choice leaves the editor already kept, as a refused stage request does.
- "with its sentence under it" in S6 names no sentence. The build read it as the field's sentence of `## Rule changes`, `SETTINGS_SAYS`, and put no sentence under the hand-over option.
- The form that asks is taller than the window, so Cancel stands below the fold, and the run's `leave.dialog` pressed the point where Cancel would stand and hit `html`. The step now scrolls Cancel into view first (`apps/desktop/test/screenshots-views.ts`), as the Machine dialog's step does. Every view that leaves the form takes the change.
- `apps/desktop/test/screenshot-command.test.ts` pinned the list of views and its count (222). It is a test file the listing names, and it failed in `test:app`, so the build changed its two names and the count to 228.

**A frame sentence the run cannot reach.** The screenshot run does not pass the view `tabs` in this tree, with or without this work. At `37049acc` and at the head the run stops with "the window never showed the blue tab's menu", which issue #560 names and whose cause that issue gives: the press point of the right button falls on the pane bar's button. The shots here come from a run in which the two mouse calls of the `tabs` view were replaced by a `contextmenu` event dispatched on the blue tab, as #560 suggests. That change was made in the working tree for the run and removed again, so no commit holds it. The run passed every view with it, 76 files for Night watch and 228 for all themes. The shots of `tabs` and every later view in that run are not committed. The frame's "screenshot run whose shots this work item commits" is met for the three views this work owns, and the run of the whole list at HEAD waits on #560.

**Seen red and mutations.** The four logic cases of `apps/desktop/test/view-create-choice.test.ts` were written before the code and failed against the tree (4 failed, 16 passed). The built-app cases of `apps/desktop/test/work-item-form-choice.test.ts` were written beside the code, so none was seen red first. Each unit was broken with `agentic mutate` after the commit, and each run went red; the file was restored by the command.
- `settingsChoice` without its `changed` test: 1 case red.
- `settingsValue` reading the remembered string with no check against the kinds: 1 red.
- `settingsOptions` without "Ask each time": 1 red.
- The change listener's `createChanged = true` replaced by false: 2 red.
- The field's value set to "ask" at opening in place of the remembered choice: 1 red.
- The refusal text emptied: 1 red.
- The keep's `if` replaced by `if (false)`: 2 red.
- The read of the choice at opening replaced by null: 1 red.
The built-app runs rebuild `dist/` in their global setup, so each mutation reached the page.

**The run on the real path.** `executed`, a probe `test_tmp_real_path2.test.ts` copied into `apps/desktop/test/`, run, and removed. The first run failed in the probe's own Cancel step, which met the fold above, and the probe was fixed and run once more. It used the machine's login shell and `gh`, a clone of this repository under the scratch whose `origin` is the repository on GitHub, and one user data folder of its own under the system's temporary folder. Both starts of the built app ran on that folder: each start's own folder was replaced, before the app opened, by a link to it, so `BuiltApp.stop` removed the link and not the folder. The folder is a true second start on the same path of data, with the app's `OWLERY_BACKGROUND=1`.
- First start, no file: Settings stood on "ask"; "Shell" saved wrote `{"create":"shell"}`.
- Second start, same folder: Settings stood on "shell"; a pick of one real issue stood on "shell" with "Your remembered choice. Settings changes it." and no box.
- "Nothing: Owlery builds it" saved wrote `{"create":"hand-over"}`; the next pick stood on "nothing" with the hand-over's sentence, the remembered sentence, no box, and Name and Branch hidden, and the form was cancelled, so no hand-over started an agent (S3).
- "Ask each time" saved wrote `{"create":null}`; the next pick stood on the question with the box (S1).
No pane or agent started: the form was cancelled each time. The probe removed its folder.

**The checks the phase took.**
- `executed`: `pnpm run typecheck` printed nothing and exited 0.
- `executed`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 98 files>` passed (96 files passed, 2 skipped; 1812 cases passed, 5 skipped). The 98 are the files of the layers `logic`, `process` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` lists for the paths this work item changes outside `agentory/` (114 files, 16 of them layer `app`). They ran at the tree of `7ac05d72`. The two commits after it change a test file of layer `app` and records, so no file of the 98 reads a changed line.
- `executed`: `OWLERY_BACKGROUND=1 pnpm run test:app` ran at that tree and failed one case, the pin in `screenshot-command.test.ts` above; 23 files passed and 3 skipped. After the fix that file alone passed (8 cases). The whole `test:app` was not run again.
- `executed`: `work-item-form-choice.test.ts` passed all 9 cases, and `view-create-choice.test.ts` all 20.
- `executed`: the screenshot run as above.

**Sizes.** `wc -l`: `apps/desktop/src/renderer/index.html` 1396, which `scripts/file-sizes.mjs` allows; `apps/desktop/test/work-item-form-choice.test.ts` 341; `apps/desktop/src/renderer/app-settings.ts` 227. `apps/desktop/test/work-item-form.test.ts` stays at 800 and took no case. No file grew past 700 lines but the one `index.html` allows.

**The read of the range.** The range read at `76e9e00a` is `agentic range agentory/threads/1796195988-the-form-decides-for-the-person-what-create-does --from 37049acc --out <scratch>/phase-2/range.txt`; it printed 1600 lines with a bound of 40, and 8 hunks cut at it. Each cut hunk's paragraph was opened in the tree where a statement hung on it. Statements the read leaves standing: `frame/design.md` *Grounding* names the view `hand-over` and "the form with 'Nothing: Owlery builds it' chosen", which that section dates to the commit the framer read, and `## Removes` and S11 say the new views take its place, as built. No statement of `routing.md` or of a frame line the build does not write contradicts HEAD. `git grep -n "hand-over" -- apps/desktop/test/screenshots-views.ts apps/desktop/test/screenshots.ts apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshot-command.test.ts` shows only the remembered choice's value and the hand-over's own words. That list is a sample: `docs/design.md` and `docs/design.ko.md` still name the old view, and the settle writes them (`frame/design.md` `## Rule changes`).
