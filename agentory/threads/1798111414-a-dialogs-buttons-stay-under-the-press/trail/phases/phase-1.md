# Phase 1: 1798111414-a-dialogs-buttons-stay-under-the-press

## What this phase found

The frame holds against the tree. H1 and every `chosen` row are built as stated.

Choices taken from the `left to the build` rows:

- The height is a rule of `apps/desktop/src/renderer/index.html` on each dialog, and the form is a column at least as tall as the dialog, whose foot takes the room above it. A button of the records dialog keeps its width by the words of its attribute `data-room`, laid out unseen under its own words. The hidden main button stays in the layout, unseen.
- The reading sentence is the field `reading` of the words `apps/desktop/src/renderer/view/records.ts#recordsDialog` gives, as the dialog of the settle has one.
- The built-app cases stand in a new file, `apps/desktop/test/dialog-keeps-place.test.ts`, since `apps/desktop/test/menu-dialogs.test.ts` stands past the guide of `scripts/file-sizes.mjs`. The page holds the plan's request back until the case lets it go, so no case races the daemon.
- No further place outside the policy root was found that says one of the two dialogs grows, or that lists the dialogs under the hold. The docstring of `recordsDialog` gained the reading sentence.

Gaps of the frame, filled. The proofer reads the result of each:

- **A Mac that always shows scroll bars.** There the bar appears once the plan makes the dialog scroll, and moves the foot to the left, against H1. Both dialogs keep the bar's room from the first frame (`scrollbar-gutter`). A case draws such bars in the page.
- **What scrolls showed under the foot.** A dialog's foot leaves one point open at the dialog's lower edge for the card's edge, and the first screenshot run showed bits of letters there in `check-move` and `records-earlier`, which now scroll in a window of the app's own size. The foot of the two dialogs closes that point with the dialog's ground and draws the card's edge over it. Every other dialog of the page keeps the open point where it scrolls, since a change of its foot would change views this work commits no shot of.
- **An answer another ask overtook during a press.** A key's plan or another opening can ask anew before the release. The held draw compares its request with the latest at the release, so the button that commits never stands on over the plan of an earlier command.

The guard `!recordsPlaceDialog.open` of `apps/desktop/src/renderer/records.ts#takeRecordsPlan` stood before the change and is kept. It survives its mutant: the dialog's close clears the request and the repository, so no case sees the moment between a close and its event.

The cases of `apps/desktop/test/dialog-keeps-place.test.ts` that stood in the phase's first commit were seen red against the code before the change:

```
agentic red --from 6250cfc2b2200e078e66a78ce85b9098c7694152 --tests "env OWLERY_BACKGROUND=1 pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/dialog-keeps-place.test.ts" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as 6250cfc2b holds them, exit 0 at HEAD e4f33a910; 0 of 1 paths did not stand at 6250cfc2b, and 0 files of HEAD's were taken out; 10.7s)
```

In the claims below `<app>` is the `--tests` command above, and `<unit>` is `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/view-records.test.ts`.

Breaks of the style: each height, the settings' height taken out, the kept room of the scroll bar, each form's foot at the lower edge, the buttons' kept width, and the hidden main button's room and its absence for a screen reader. The survivor was an empty alternative text of the unseen words, which the phase took out as needless. The unseen words' `visibility` was then broken in a run of its own, and the strip under the foot in another:

```
agentic mutate apps/desktop/src/renderer/index.html --replace "#settings-dialog { height: 920px; scrollbar-gutter: stable; }" "" --replace "#settings-dialog { height: 920px" "#settings-dialog { height: 900px" --replace "#records-dialog { height: 680px" "#records-dialog { height: 700px" --replace "#records-dialog { height: 680px; scrollbar-gutter: stable; }" "#records-dialog { height: 680px; }" --replace "#records-form > .row.end { margin-top: auto; }" "#records-formx > .row.end { margin-top: auto; }" --replace "#settings-form > .row.end, " "" --replace '#records-form > .row.end > button::after { content: attr(data-room) / ""; height: 0; visibility: hidden; }' "" --replace '#records-submit[hidden] { display: inline-flex !important; visibility: hidden; }' "" --replace '#records-submit[hidden] { display: inline-flex !important; visibility: hidden; }' '#records-submit[hidden] { display: inline-flex !important; }' --replace 'attr(data-room) / ""' 'attr(data-room)' --tests "<app>"
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (57.9s)
```

```
agentic mutate apps/desktop/src/renderer/index.html --replace 'attr(data-room); height: 0; visibility: hidden;' 'attr(data-room); height: 0;' --tests "<app>"
red: the cases failed against the mutation (exit 1) (14.5s)
```

```
agentic mutate apps/desktop/src/renderer/index.html --replace "left: 0; height: 1px; background: var(--ground-raised);" "left: 0; height: 0; background: var(--ground-raised);" --tests "<app> test/dialog-foot.test.ts"
red: the cases failed against the mutation (exit 1) (304.6s)
```

Breaks of the hold in each dialog, of the comparison with the latest request, of the settings' closed dialog and of the reading sentence's draw. The first call's survivor is the whole guard of the records dialog, which held no case until the case opening "draws no plan whose answer came during a press" was written. The second call shows it red, and its survivor is the kept guard named above:

```
agentic mutate apps/desktop/src/renderer/records.ts --replace "  hold.draw(() => {" "  [0].forEach(() => {" --replace "if (requestId !== recordsPlanRequest || !recordsPlaceDialog.open) return;" "" --replace '  say("records-reading", words.reading);' "" --tests "<app>"
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (20.5s)
```

```
agentic mutate apps/desktop/src/renderer/records.ts --replace "requestId !== recordsPlanRequest || !recordsPlaceDialog.open" "!recordsPlaceDialog.open" --replace "requestId !== recordsPlanRequest || !recordsPlaceDialog.open" "requestId !== recordsPlanRequest" --tests "<app>"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (23.1s)
```

```
agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --replace "  hold.draw(() => {" "  [0].forEach(() => {" --replace "requestId !== settingsPlanRequest || !settingsDialog.open" "requestId !== settingsPlanRequest" --tests "<app>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.2s)
```

```
agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --replace "requestId !== settingsPlanRequest || !settingsDialog.open" "!settingsDialog.open" --replace "  hold.draw(() => {" "  [0].forEach(() => {" --tests "<app>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.6s)
```

Breaks of the reading sentence's words, held by the case of `apps/desktop/test/view-records.test.ts` opening "says that it reads until the first plan or its refusal":

```
agentic mutate apps/desktop/src/renderer/view/records.ts --replace "...unplanned, reading: READING_SAYS," "...unplanned," --replace 'scope, reading: "", move' 'scope, reading: READING_SAYS, move' --replace '    reading: "",' '    reading: READING_SAYS,' --tests "<unit>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

The search for the facts the change removed or changed, that the two dialogs grow (R1), which dialogs take an answer after a press (R2), and what a dialog says that it does while it waits:

```
git grep -n -i -e 'grows when' -e 'moves "Not now"' -e 'moves Save and Cancel' -- apps docs scripts
git grep -n -F -e "takes the daemon's answers it waits for" -e "데몬의 답도 버튼을 뗀 뒤에야" -e "Every draw a daemon's answer asks for goes" -- apps docs scripts
git grep -n -i -e 'dialog.*grow' -e 'Cancel down' -- apps docs scripts
git grep -n -i -e "takeSettingsPlan" -e "takeRecordsPlan" -e "window's hold" -e "through the hold" -e 'before the plan' -e "until the plan" -e 'plan is drawn' -- apps docs scripts
```

- `apps/desktop/test/machine-dialog.test.ts` and `apps/desktop/test/pane-tabs.test.ts` say that the loss moves Cancel down: they speak of the delete dialog, which the frame leaves out.
- `apps/desktop/test/menu-dialogs.test.ts` says that the plan moves Cancel down: it speaks of the "New work item" form, which the frame leaves out.
- `docs/architecture.md` *Overall layout* is printed for a sentence on modules that says nothing of a dialog's size.
- The other places the last command prints speak of other dialogs, of the hold itself, or of what the two dialogs do at HEAD.

The screenshot run passed at `42dbea41c`, before the strip under the foot, and at `0aa27d02d`, and the shots committed are the last run's. Between them one run failed in the view of a finding's line in the "Changes" tab, which this work does not touch: a press and its release both arrived on the finding's button and no click reached it. In a window of the app's own size the settings fill the height the window gives a dialog, with room above the foot. "Close" stands with the main button's room empty at its right, as H1 has it.
