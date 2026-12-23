# Phase 4: 1798039754-a-redrawn-list-keeps-the-keyboard

## What this phase found

**The dialog "Open a release" takes a whole answer after the release, and not its drawing alone (gap of K11).** K11 says that the answer is drawn after the control did what it does. An answer taken at once and drawn later would change what the press acts on: a plan that came under the button would let "Open the release" run a setup the person had not read, and a proposal that reordered the issues would let "Earlier" move another issue. So `apps/desktop/src/renderer/release-dialog.ts#takeRelease`, `#takeReleaseRefusal`, `#takeHandOverDone` and `#releaseConnectionClosed` hand the hold the taking itself. A press then acts on the dialog as it stood under it. The refusal of a press that opens or continues a release waits too, since its sentence moves the dialog's foot under the pointer. Judged against `docs/architecture.md`, the paragraph on a press that outlasts the lists.

**That paragraph now names the dialog too, which the frame's `## Rule changes` does not hold.** It says what waits for the release, so it was false by omission once K11 stood. Both editions gained one sentence, and its check line `apps/desktop/test/draft-releases-view.test.ts`.

**The press of "Continue" and the press of "Continue with this setup" are two controls.** The first reads the release's plan, the second runs its setup. Under one address a second Enter, or one held down, would run the setup as the plan came in. So the keyboard goes to the page there. This is K4 where K9 could be read to say otherwise, judged against H2: an address names what the control does.

**The archive's folders got no address (departure from *Scope* item 4).** `apps/desktop/src/renderer/removal.ts#showArchive` draws those rows again only where a folder or a size changed, and the open dialog takes a new plan only after `#readArchivePlan` emptied the list. So no draw puts a row in place of the same row, and a wrap would do nothing. After a refused archive the keyboard on a "Keep" box is lost, as K4 has it for a control that is gone.

**A field's typed text had to be kept, and not only its selection (K10).** The Accounts dialog wrote the account's old name into the field at each draw and selected it. `apps/desktop/src/renderer/accounts.ts` keeps what was typed, and selects the name only at the press of "Rename".

**A control that acts at a focus:** one stands near this phase's places, the field "Issue" of the form "New work item", whose `focus` and `blur` draw the picks. It stands outside the place drawn, so no give-back reaches it. Tab goes from that field to "Clear" and only then to a pick's "Remove", so the draw at its `blur` takes no pick from under the keyboard.

**The settle's presses are turned off inside the wrap.** They were turned off after the give-back, which left the keyboard on a press that was off. "Close" now takes it then too.

**Four assertions stand outside the files H3 names (departure from H3).** The release's "Publish…" and the boxes and "Earlier" of its form are held in `apps/desktop/test/draft-releases-view.test.ts`, whose world holds a closed release. The usage panel, the picks and the shared workflows are held in `usage-panel.test.ts`, `work-item-form.test.ts` and `adoptions-dialog.test.ts` of `apps/desktop/test/`. The settle's stand in `carry-dialog.test.ts` as before, and the release's word in `release-dialog-word.test.ts`.

**K8 changed what a run of the suite may expect of a file read again.** The built-app files, run once at the end of this phase, failed two cases of `apps/desktop/test/korean-file-edit.test.ts`, with the same message in a second run of that file alone. The typed run rewrote its file while the text had the keyboard and relied on the new text starting at its first line. Since phase 3 the cursor keeps its line, so the next word went to the line the last one ended on. `korean-file-edit.ts#freshFile` now takes the keyboard off the text before it rewrites the file. The window does what K8 asks, so nothing of it changed.

**Choices of the rows left to the build.** Each list of a dialog is a place of its own. Two lists of the dialog of shared workflows can offer the same adoption, so one wrap around both could move the keyboard from one list to the other. The answer of K11's case is delayed by a file that the stand-in for `gh` waits on, and the case removes it while the button is down, so nothing waits for a time.

#1538's lost press was seen red against the window as phase 3 left it. The daemon's answer came while the button was down on "Open the draft", and the release raised no click:

```
agentic red --timeout 2400 --from 17e2cf0e5 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/draft-releases-view.test.ts --bail 1'" apps/desktop/src/renderer
AssertionError: the click of the press the error came into: expected [] to deeply equal [ 'Open the draft' ]
agentic red: red (exit 1 with the paths as 17e2cf0e5 holds them, exit 0 at HEAD 3fce0a198; 0 of 1 paths did not stand at 17e2cf0e5, and 0 files of HEAD's were taken out; 10.1s)
```

K9's case was seen red the same way, with the keyboard on the page after one draw of the hidden repositories:

```
agentic red --timeout 2400 --from 17e2cf0e5 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/keyboard-place.test.ts --bail 1'" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as 17e2cf0e5 holds them, exit 0 at HEAD 3fce0a198; 0 of 1 paths did not stand at 17e2cf0e5, and 0 files of HEAD's were taken out; 38.8s)
```

Each seam and each address the cases rest on, taken out or changed. `$K`, `$D` and the others stand for the command above with `keyboard-place`, `draft-releases-view` and the file named, and each path stands under `apps/desktop/src/renderer/`. The three breaks of `accounts.ts` are the wrap, the text that was typed and the selection at the press:

```
agentic mutate accounts.ts --replace "keepKeyboard(list, () => {" "((_: HTMLElement, run: () => void) => run())(list, () => {" --replace "field.value = renamedTo;" "field.value = row.name;" --replace 'list.querySelector("input")?.select();' "" --tests "$K"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (78.2s)
```

```
agentic mutate repository-dialogs.ts --replace "keepKeyboard(list, () => list.replaceChildren(...rows));" "list.replaceChildren(...rows);" --tests "$K"
red: the cases failed against the mutation (exit 1) (39.3s)
```

The five of `release-dialog.ts` are the wrap, an answer taken at once, a refusal taken at once, two presses under one address, and an "Earlier" named by its place in the list. The second and third `--replace` hold line breaks, which are left out here:

```
agentic mutate release-dialog.ts --replace "keepKeyboard(list, () => list.replaceChildren(...rows));" "list.replaceChildren(...rows);" --replace "hold.draw(() => { takeAnswer(message); });" "takeAnswer(message);" --replace "hold.draw(() => { // The refusal of a press" "((run: () => void) => run())(() => { // The refusal of a press" --replace 'button.dataset.keyboard = `open-draft ${address}`;' 'button.dataset.keyboard = `publish ${address}`;' --replace '`earlier ${String(pick.number)}`' '`earlier ${String(index)}`' --tests "$D"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (31.2s)
```

```
agentic mutate release-dialog.ts --replace 'field.dataset.keyboard = `word ${id}`;' "" --tests "<release-dialog-word.test.ts>"
red: the cases failed against the mutation (exit 1) (7.4s)
```

```
agentic mutate usage.ts --replace "keepKeyboard(blocksPlace, () => blocksPlace.replaceChildren(...blocks), () => panel);" "blocksPlace.replaceChildren(...blocks);" --replace ", () => panel);" ");" --tests "<usage-panel.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (57.6s)
```

```
agentic mutate settle.ts --replace 'press.dataset.keyboard = `carry ${directory} ${String(carries)}`;' "" --replace '() => byId("settle-close"),' "" --tests "<carry-dialog.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (35.2s)
```

```
agentic mutate issue-field.ts --replace "keepKeyboard(picks, () => picks.replaceChildren(...chosen.map(pickElement)));" "picks.replaceChildren(...chosen.map(pickElement));" --tests "<work-item-form.test.ts>"
red: the cases failed against the mutation (exit 1) (47.1s)
```

```
agentic mutate adoptions.ts --replace "keepKeyboard(list, () => list.replaceChildren(...entries.map(entryPart)));" "list.replaceChildren(...entries.map(entryPart));" --tests "<adoptions-dialog.test.ts>"
red: the cases failed against the mutation (exit 1) (12.3s)
```

At the end of the phase the built-app files ran once, as `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`: 495 cases passed, the two above failed, and 20 were skipped, which are the runs a person types, the real role sessions, the measurements and the screenshots. After the repair of `korean-file-edit.ts` that file passed, 24 cases with the typed run skipped. The other files that read what phases 3 and 4 changed and start no app passed, 129 cases.
