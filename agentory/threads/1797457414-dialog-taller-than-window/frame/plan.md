# Implementation Plan: a dialog taller than the window keeps its buttons in reach (#1377)

## Technical context

The tree as read at `77ade5581`.

- `apps/desktop/src/renderer/index.html`, the window's page: its dialogs' markup and the dialog rules of its style. The producer and the four rules that make one dialog's foot stick are `frame/design.md` G2. The dialogs and the forms of their feet are G3.
- `apps/desktop/test/machine-dialog.test.ts`, whose helper that saves scrolls Save into sight first (G5).
- `apps/desktop/test/built-app.ts` *click*, which makes a press of a cut Save miss at the base (G5).
- `apps/desktop/test/settings-budgets.test.ts`, `apps/desktop/test/update-app.test.ts` and `apps/desktop/test/theme-controls.test.ts`, which read a dialog's foot or the Accounts dialog's form (G4).
- `apps/desktop/src/main/main.ts` *createWindow* and `apps/desktop/src/main/window-size.ts`, the window's least size (G6).
- `apps/desktop/test/screenshots-held.ts` and `apps/desktop/test/screenshots-views.ts`, the scene's scrolls inside a dialog (G8).
- `docs/design.md` and `docs/design.ko.md` *Components and their states* (`frame/design.md` `## Rule changes`).

The engine's behaviour the plan stands on is G1, measured in the Electron the app pins.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One rule makes the foot of every dialog stick at the dialog's lower edge, on the dialog's ground, selecting the foot by its place (H1), with the dialog as the box that scrolls, as it is now | A dialog whose foot stands elsewhere keeps a cut foot. The case of *Scope* item 6 fails for it. A part that a script scrolls to the dialog's lower edge lands under the foot (G8). | chosen: the issue asks for every dialog, and the rule stands once in the style and once in `docs/design.md`. The premise that keeps the dialog as the box that scrolls is checked: in the Electron the app pins, a foot made to stick is whole at the top and at the end of the scroll, and a focused field clears it (G1, executed). |
| A fifth rule of the same kind, `#machine-dialog .row.end`, beside the four of G2 | Each dialog that grows later is cut until somebody adds its own rule, as the Machine dialog was after four had one. The issue's "every dialog" is not met. | rejected: it fixes the symptom in one dialog, and what produces it, the dialogs' common layout, stands in the repository (G2). |
| Each dialog drawn as a column whose middle scrolls and whose foot stands outside the scroll, so the dialog itself no longer scrolls | Every dialog's markup gains a scrolling part. The cases and scenes that scroll the dialog itself, `settings-budgets.test.ts` and the view `machine` of `screenshots-views.ts` (`scrollTop = 0`), scroll a box that no longer moves, and each must find the new one. | rejected: it gives S1 and S2 at a cost in every dialog's markup and in each reader of the dialog's scroll, where a foot that sticks already holds four dialogs (G2) and holds every form of foot in G3 once H1 stands (G1). |
| A least height for the window, so that no dialog stands taller than it | A dialog that grows with its lists, as the Machine dialog with its heavy commands and the Settings dialog with its budgets, passes any least height. A person's screen can be smaller than that height. | rejected: no height bounds a dialog's lists. A least height is a follow-up of its own (`frame/design.md` *What the daemon could do beyond the issue*). |
| The room above the buttons drawn only while the dialog scrolls, through a query of the scroll's state | Two forms of one component, one for a dialog that fits and one for a dialog that scrolls. | rejected: `docs/design.md` *Principles* rule 8 gives a component one form, and the four dialogs of G2 already draw the room (S3). |
| The case of `settings-budgets.test.ts` that holds the Settings dialog's foot stays beside the case of *Scope* item 6 | Two cases hold the Settings dialog's foot, and `node apps/desktop/scripts/case-candidates.mjs` may print them as a pair. | chosen: it holds the dialog at the height its daemon's budgets give it, with the last budget's field above the buttons, which the case of *Scope* item 6 does not draw, since it opens each dialog with no daemon's data. |
| The case of *Scope* item 6 opens each dialog by `showModal` from the page, and not by each dialog's own path | A dialog whose opening adds parts above its foot is held without those parts. | chosen: the foot's rule is the page's style, the same whatever opened the dialog, and each dialog's own path needs its own daemon's data. S1 holds the Machine dialog on its own path, and phase 2's shots show dialogs opened on theirs. |
| How the Accounts dialog's foot reaches the dialog's scroll: the form "Add an account" draws no box of its own, or the foot moves out of the form and its submit button names the form by its `form` attribute | | left to the build: both meet H1 and both keep `#accounts-form input`, which `theme-controls.test.ts` reads, and the case of *Scope* item 6 holds the result either way, so no other person, program or later phase breaks on either. |
| The foot's ground reaching sideways into the dialog's padding, as the Settings rule draws it, or standing inside the content's width, as the records rule draws it | | left to the build: nothing of a dialog's content is drawn in its side padding, so either ground covers all that scrolls behind the foot, and the shots read the same, so no person, program or later phase breaks on either. |
| The window's height in the cases of *Scope* items 5 and 6 | | left to the build: each case first holds that its dialog scrolls in the window it runs in, so a height that does not make the dialog scroll fails the case. No other person, program or later phase reads the height. |
| Which views' shots phase 2 commits | | left to the build: the proofer and the inspector read which views the change moved, in `trail/phases/phase-2.md` under `## What this phase found`, beside the shots in the work item's folder `screenshots/`. |

## Phases

**Phase 1's search** prints, at the phase's close, the lines of `frame/keep-1.txt` alone. Run from the repository's top level:

```
git grep --no-color --no-line-number -P '#[a-z-]+-(dialog|form) (> )?\.row\.end \{|#(discard-edit|close-pane)-dialog \.row|The foot stays at the dialog'"'"'s bottom|are in reach at any scroll|발은 그 위의 것이 스크롤되는|어느 위치로 스크롤해도|-(cancel|submit|close)"\)\.scrollIntoView' -- docs apps/desktop ':!agentory/threads/1797457414-dialog-taller-than-window' | LC_ALL=C sort | diff - agentory/threads/1797457414-dialog-taller-than-window/frame/keep-1.txt
```

The keep file holds the three scrolls of a Cancel of `frame/design.md` G7, which phase 2 removes (*Scope* item 7). **Phase 2's search** is the same `git grep` with no `diff`, and it prints nothing.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Every dialog keeps its buttons whole at the window's foot while the rest of it scrolls, the Machine dialog's Save is pressed with no scroll, and the rule stands once in both editions of the design document. *Scope* items 1, 2, 3, 4, 5 and 6; H1. | In `apps/desktop`: `pnpm run typecheck`, once. `node scripts/test-in-electron.mjs` over the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, which hold `test/machine-dialog.test.ts`, `test/settings-budgets.test.ts`, `test/update-app.test.ts`, `test/theme-controls.test.ts` and the file of *Scope* item 6's case. `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs` over `test/machine-dialog.test.ts` and the file of *Scope* item 6's case, once. From the top: `node scripts/documents-check.mjs`, and phase 1's search above. Each new or changed case seen red with `agentic red` against the commit before the change. Run on the real path for the issue's first and third *Done when* items: the run of `test/machine-dialog.test.ts` alone, which starts the built app with its daemon, opens the Machine dialog by its button and presses Save with no scroll, and which the layer's `BUDGET_MS` of `apps/desktop/scripts/layers.mjs` bounds. It proves only that Save is pressed and kept with no scroll, which no case of the page's style alone holds. For the second item, the document is the promise: phase 1's search and `node scripts/documents-check.mjs` read `docs/design.md` and `docs/design.ko.md` in the tree. | c9292a4e9 |
| 2 | H1 | The screenshot scene no longer scrolls to a dialog's buttons, and the pull request carries the shots of each view whose drawing the change moved. *Scope* item 7; S5. | In `apps/desktop`: `pnpm run typecheck`, once, and `pnpm --filter @owlery/desktop run screenshots`, the heavy command `screenshots` of `agentory/config.json`, once after the scene's change. From the top: phase 2's search above, which prints nothing. Run on the real path for S5: that one screenshot run, which starts the built app on its scene and opens each dialog's view on that view's own path. It proves only how the views draw the foot, which no case reads. | a34ec9a23 |

## Overlap with the release

Read on 2026-12-17 from the milestone `release: 0.10.0`, its issues, and each branch of its items.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1375 | No file of this work. It carries the release's version move. | #1375 | The milestone's order puts it first in track 1 with the version move, and this build takes it by merging the base once it merged. Its branch held only its routing on 2026-12-17. |
| #1261 | `apps/desktop/src/renderer/index.html`: the release dialog's rules, one of which this work removes (`frame/design.md` `## Removes`), and its markup above the foot; and `docs/design.md` with `docs/design.ko.md` *Components and their states*. | #1377 | Track 1 runs before track 3, and this diff is the smaller. #1261 then adds its line above a foot every dialog keeps, and reads the row "A dialog" as this work leaves it. Its branch held only its routing on 2026-12-17. |
| #1100 | `docs/design.md` and `docs/design.ko.md` *Components and their states*, in another row ("A line of the inbox"), and comments of `apps/desktop/src/renderer/index.html` over the inbox's lines. | #1377 | Track 1 runs before track 2, and #1100 is framed after #1257's frame. No `from` of either design quotes the other's text, so the later merge keeps both rows' changes. Its frame was read on its branch on 2026-12-17. |

#1101, #1257, #1260, #1373 and #1374 had no frame committed on 2026-12-17, and none of their issues names a dialog's foot or the rows of `## Rule changes`. #1257 changes the usage panel, which this work leaves out (`frame/design.md` *Scope*). #1082 waits on a person's run and changes no file of this work.

## Operational impact

No migration, environment variable or dependency. The change draws every dialog's foot with room above its buttons on the dialog's ground, so a dialog that fits the window shows a little more room above its buttons than before (`frame/design.md` S3).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
