# Phase 1: 1797457414-dialog-taller-than-window

## What this phase found

**The frame holds.** `frame/plan.md` holds no correction row. Each coordinate of `frame/design.md` G2, G3, G4 and G5 that phase 1 builds on was read at HEAD before the build: the four rules of G2, the rule of the close-pane and discard-edit dialogs' row, the forms of the feet in G3, and the scroll before Save in `apps/desktop/test/machine-dialog.test.ts`. Each stood as the frame states it. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.** The round reads each.

- *How the Accounts dialog's foot reaches the dialog's scroll*: the form "Add an account" draws no box of its own, by the rule `#accounts-form { display: contents; }` of `apps/desktop/src/renderer/index.html`. The markup stays as it was, so the form's submit listener in `apps/desktop/src/renderer/accounts.ts` and the read of `#accounts-form input` in `apps/desktop/test/theme-controls.test.ts` stay as they were. `frame/design.md` G1 measured this option in the Electron the app pins.
- *The foot's ground, sideways or inside the content's width*: the foot reaches into the dialog's side padding, as the Settings rule drew it. A focus ring or an edge that stands past the content's width then scrolls behind the foot's ground too.
- *The window's height in the cases*: the Machine dialog's case runs in a window 1230 by 560 points (`LEAST_WIDTH` and `SHORT_HEIGHT`), and first holds that the dialog scrolls there. The case of every dialog gives each dialog the least box that holds its foot and the part above the foot, with 16 points to spare, in a window 32 points taller, at the least width, and first holds that this box is shorter than the dialog.

**A decision settled while writing the case of every dialog.** Its first form gave each dialog a box of three fifths of its height. Against that form, a mutant that took `display: contents` off the Accounts form survived, because a bare Accounts dialog holds no accounts, and the form stood in sight at the top of the scroll. The least box scrolls every part above the form behind the foot, and the mutant is red against it. A mutant that took the room above the buttons away also survived the first form, so the case now holds that a point 4 points above the first button stands on the foot's ground (`roomAbove`). Judged against `skills/implement/SKILL.md` *Mutation-test every unit that adds behaviour*.

**For phase 2.** The two cases resize the window with `setContentSize` of the main process, so each file's app starts with `inspectMain`. A part that the scene scrolls to a dialog's lower edge with `block: "end"` now stands under the foot (`frame/design.md` G8), and the foot is 16 points taller than a foot in the flow was, with the room above its buttons.

**The keep file.** Phase 1 added, changed and removed no line of `frame/keep-1.txt`. The three scrolls of a Cancel it holds are phase 2's.

**A run the *Verified by* cell does not name.** `docs/testing.md` *The runs of a work item* has a phase that changed what the built app is built from run the built-app files in one batch, with `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`. `apps/desktop/src/renderer/index.html` is such a path, and the cell names the five built-app files alone, so the phase also ran that batch.

The case of every dialog was seen red against the base, with `apps/desktop/src/renderer/index.html` as `90fa51a1f` holds it. The run printed, for each dialog but the four whose feet already stuck, a foot not whole at the top of the scroll and not on the dialog's ground, and no foot at all for the close-pane and discard-edit dialogs.

```
agentic red --timeout 0 --from 90fa51a1f --tests "node scripts/test-in-electron.mjs test/dialog-foot.test.ts" src/renderer/index.html
agentic red: red (exit 1 with the paths as 90fa51a1f holds them, exit 0 at HEAD c9292a4e9; 0 of 1 paths did not stand at 90fa51a1f, and 0 files of HEAD's were taken out; 19.9s)
```

The Machine dialog's case of S1 was seen red against the base, where it failed on `Error: the click of #machine-submit was not sent in 30 s: its middle stands outside the window`.

```
agentic red --timeout 0 --from 90fa51a1f --tests "node scripts/test-in-electron.mjs test/machine-dialog.test.ts -t S1" src/renderer/index.html
agentic red: red (exit 1 with the paths as 90fa51a1f holds them, exit 0 at HEAD b7b4c7c70; 0 of 1 paths did not stand at 90fa51a1f, and 0 files of HEAD's were taken out; 90.8s)
```

The mutation run at `b7b4c7c70` broke the seams the change touches, each in `apps/desktop/src/renderer/index.html`, under `test/dialog-foot.test.ts` and `test/settings-budgets.test.ts`. The removed Settings rule is held by the case of `test/settings-budgets.test.ts` opening "scrolls the dialog, which stands taller than the window", which failed under mutants 1 and 3, and by the case of `test/dialog-foot.test.ts`. The removed rule of the close-pane and discard-edit rows is held by the case of `test/dialog-foot.test.ts`, which failed under mutant 6. Mutants 1 to 4 broke the foot's rule: no `position: sticky`, no ground, no foot inside a form, no foot that is the dialog's own last part. Mutant 5 took `display: contents` off the Accounts form, mutant 6 made the close-pane dialog's foot a row of the class `row` alone, and mutant 7 took the room above the buttons away. Mutants 5 and 7 survived that form of the case, and the decision above answers them.

```
agentic mutate src/renderer/index.html --timeout 900 --out "<scratch>/mutants-index" --tests "node scripts/test-in-electron.mjs test/dialog-foot.test.ts test/settings-budgets.test.ts" --replace "last-child { position: sticky; " "last-child { " --replace "padding: var(--space-4) var(--space-7) var(--space-7); background: var(--ground-raised); }" "padding: var(--space-4) var(--space-7) var(--space-7); }" --replace "dialog > .row.end:last-child, dialog > form:last-child > .row.end:last-child {" "dialog > .row.end:last-child {" --replace "dialog > .row.end:last-child, dialog > form:last-child > .row.end:last-child {" "dialog > form:last-child > .row.end:last-child {" --replace "#accounts-form { display: contents; }" "#accounts-form { }" --replace "<p id=\"close-pane-sentence\"></p>
      <div class=\"row end\">" "<p id=\"close-pane-sentence\"></p>
      <div class=\"row\">" --replace "padding: var(--space-4) var(--space-7) var(--space-7); background" "padding: 0 var(--space-7) var(--space-7); background"
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (682.1s)
```

`<scratch>` is the crafter's scratch folder of this phase. The same two mutants were red against the case as `c9292a4e9` holds it: mutant 1 on the Accounts dialog alone, at `wholeAtTop` and `roomAbove`, and mutant 2 on every dialog at `roomAbove`.

```
agentic mutate src/renderer/index.html --timeout 900 --out "<scratch>/mutants-index-2" --tests "node scripts/test-in-electron.mjs test/dialog-foot.test.ts" --replace "#accounts-form { display: contents; }" "#accounts-form { }" --replace "padding: var(--space-4) var(--space-7) var(--space-7); background" "padding: 0 var(--space-7) var(--space-7); background"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (148.4s)
```

**The phase's runs, at `c9292a4e9`.** Each command ran in `apps/desktop` unless it says the top, with the session's variables stripped.

- `pnpm run typecheck`: exit 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths, from the top, printed `test/citations.test.ts`, `test/dialog-foot.test.ts`, `test/file-sizes.test.ts`, `test/machine-dialog.test.ts`, `test/role-bundle-shared-skills.test.ts`, `test/tests-reading.test.ts` and `test/themes.test.ts`.
- `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/tests-reading.test.ts test/themes.test.ts`: exit 0, 5 files and 62 cases passed.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts test/dialog-foot.test.ts`: exit 0, 2 files and 14 cases passed.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: exit 0, 51 files passed and 7 skipped, 373 cases passed and 13 skipped. It ran `test/machine-dialog.test.ts`, `test/dialog-foot.test.ts`, `test/settings-budgets.test.ts`, `test/update-app.test.ts` and `test/theme-controls.test.ts`, each passing. Its run of `test/machine-dialog.test.ts` is the run on the real path the cell names: the built app with its daemon, the Machine dialog opened by its button, and Save pressed with no scroll.
- From the top, `node scripts/documents-check.mjs`: exit 0.
- From the top, phase 1's search of `frame/plan.md` *Phases*: exit 0, and it printed nothing. The same `git grep` at `90fa51a1f` printed 13 lines, so the pattern finds what it looks for.
- The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
