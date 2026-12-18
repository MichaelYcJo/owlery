# Phase 3: 1797602920-an-unsaved-edit-is-lost-at-quit-or-reload

## What this phase found

**The frame holds as its correction rows correct it, with one statement of the tree that HEAD contradicts and the gaps filled below.** The frame was judged against the tree at `5a339f128` before the build. Each path of *Scope* items 4 and 6 stands. `trail/phases/phase-2.md` *What phase 3 needs* held: `apps/desktop/src/renderer/unsaved-edits.ts` gave no way to wait for every answer, and this phase adds it. G10's two searches printed one line each before the build, as the frame records, and print none after it (below).

**Departure: G12's statement that U1 to U3 need no new part of the harness does not hold for U2.** `apps/desktop/test/built-app.ts` made the folders `suite-gh` and `suite-shell` under the folder of user data with a `mkdirSync` that fails where the folder stands, so a second start on the folder an earlier start made failed with `EEXIST`. The build makes both folders where they do not stand, and the start's comment says that a case may start the app again on the folder an app it quit left. The stand-ins in them are written anew at each start (`apps/desktop/test/stand-ins.ts#standIn` removes the file first). This change was broken under U2's case, as the mutation claims below show. The grounds are `frame/design.md` U2, which names a second start on the same folder of user data, and `docs/testing.md` *The layers*, under which each built-app file launches its own app.

**Gaps of the frame filled by this phase.** The proofer and the inspector read each one here.

- *The wait the build sets* (U10). `apps/desktop/src/renderer/view/unsaved-edits.ts#HAND_OVER_BEFORE_END_MS` is 3,000 ms. It is chosen and not measured. "Restart Daemon…" is what a person presses at a daemon that answers nothing, and that restart waits the whole wait; an answer is one write of a file in the run folder. The case of the update's word, which bounds the word's time from the press by this value, passed in the slowed run below.
- *Which edits the end hands over* (U10). `apps/desktop/src/renderer/file-edit.ts#handedOverBeforeEnd` hands over the tab's edit and each edit kept while its tab is away, where its text is unsaved, and then waits for the answers of every hand-over of the window. A text already handed over and kept is not sent again (`handOverDoes`). So the hand-over at the end sends again only a text whose last hand-over the daemon refused, or one a read changed and no hand-over has sent; every other text was handed over as it was typed.
- *A daemon that does not know a hand-over* (U10, U11). The wait settles where no hand-over of the window is on its way. Such a daemon is sent none after its first answer, so an end at it goes on at once.
- *Where the case of U2 starts the app again.* The first start keeps the folder of user data it made, the second start names it with `userDataAt`, and the file removes it after the second app's stop. The cases of the file share one app, so the new cases stand last in it and the case of U2, which quits that app, is the file's last.

**Decisions settled while writing the code**, each judged against the document named:

- The order and the bound stand in `apps/desktop/src/renderer/view/unsaved-edits.ts#beforeEnd`, given the window's timer, so `apps/desktop/test/view-unsaved-edits.test.ts` holds them without the page. This follows `apps/desktop/src/renderer/view/connection.ts#answerWaits`, which is given its timer the same way. Judged against `frame/design.md` *Scope* item 3, which puts what the window decides without the page in that module, and U10.
- The wait settles in one place, `apps/desktop/src/renderer/unsaved-edits.ts#afterAnswer`, which every answer to a hand-over passes, kept, refused or not known. An edit waits for an answer only while a hand-over of its work item is on its way, so the wait reads the hand-overs on their way alone. Judged against U10.
- The press of the dialog before "Restart Daemon…" and "Quit Owlery Completely…" keeps its button off during the wait, as it does until the main process answers (`apps/desktop/src/renderer/removal.ts#endDaemon`). The update's word waits before it asks the main process (`apps/desktop/src/renderer/update.ts#restart`). Judged against U10 and `docs/design.md` *The file being edited*, which this phase does not change.
- U3's case under the app kills the daemon with `SIGKILL`, which gives no warning, and so holds U9 in the same case: the page's own reload starts the daemon in its place, which reads the store at its start. The restart from the dialog is U10's case, and it holds U3 for that end too.
- The cases of the update's word and of the restart from the dialog hold a hand-over in the page while the end is pressed, so the daemon takes it only where the end waits for it. Each waits 500 ms after the press, commented as a wait that measures time on purpose, and reads that the end has not gone yet. The update's word is read against the clock from before the press, under `HAND_OVER_BEFORE_END_MS`, which an end that missed the answer would wait out, and each reading is recorded with `apps/desktop/test/recorded-times.ts#recordReading`. Judged against `docs/testing.md` *Waits*.
- The case of the refused edit holds the page's reads of the file while the update's word is pressed. A read of a file whose text is unsaved hands the text over too (`apps/desktop/src/renderer/file-edit.ts#editTakes`), and the break of the hand-over at the end survived two runs until the reads were held.
- The update's first case starts on a new page. The case before it leaves the page renaming its lettings go, so in a run of the whole file the cases after it kept an edit they had undone. That run failed five cases at `28eb89d80`, and `bcedddb68` starts the case on a new page.

**The rule's searches (U17) print no line of `docs/` at `bcedddb68`.** Before the build each printed one line (G10).

```
git grep -n -F "a restart of the daemon lose it" HEAD -- docs
(no line, exit 1)
git grep -n -F "데몬을 다시 시작하면 사라집니다" HEAD -- docs
(no line, exit 1)
```

**The units this phase adds were broken by `agentic mutate`, in `apps/desktop`, each under the cases named.** `<scratch>` is the crafter's scratch folder of this phase. The wait before an end, `src/renderer/view/unsaved-edits.ts#beforeEnd`, was broken at `9b5191dd7` without its settling at the answers and without its timer.

```
agentic mutate src/renderer/view/unsaved-edits.ts --replace ... (2 pairs) --tests "node scripts/test-in-electron.mjs test/view-unsaved-edits.test.ts --bail 1" --out <scratch>/mutants-view
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

The window's wait for the answers, `src/renderer/unsaved-edits.ts#handedOver`, was broken at `9b5191dd7` with: a wait that settles with hand-overs on their way; a settling that settles nothing; no settling at the call where nothing is on its way; and no settling after an answer. Each was red in the case of the update's word, the first at the count of the words the main process took after the 500 ms, the others at the clock's bound.

```
agentic mutate src/renderer/unsaved-edits.ts --replace ... (4 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1 -t U10" --out <scratch>/mutants-page
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (26.3s)
```

`src/renderer/file-edit.ts#handedOverBeforeEnd` was broken at `9b5191dd7` without its wait, which was red at the count of the words, and without its hand-over of each unsaved edit, which survived. It survived again at `afc7814d8`. At `28eb89d80` the case of the refused edit holds the page's reads, as *Decisions* states, and the break is red there, at the wait for the daemon keeping the edit.

```
agentic mutate src/renderer/file-edit.ts --replace ... (2 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1 -t U10" --out <scratch>/mutants-file-edit
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (15.3s)
agentic mutate src/renderer/file-edit.ts --replace '  for (const each of [edit, ...[...kept.values()].map((one) => one.edit)]) if (each?.unsaved === true) handOverOf(each);' '  void kept;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1 -t U10" --out <scratch>/mutants-file-edit-c
red: the cases failed against the mutation (exit 1) (39.0s)
```

**Each seam the change wires in was broken under the same file, and each break was red.** The seams were the calls of `handedOverBeforeEnd` at `src/renderer/removal.ts#endDaemon`, red in the restart's case at the read that the daemon still ran after 500 ms, and at `src/renderer/update.ts#restart`, red in the case of the update's word at the count of the words. Both ran at `9b5191dd7`.

```
agentic mutate src/renderer/removal.ts --replace 'void handedOverBeforeEnd().then(async () => {' 'void Promise.resolve().then(async () => {' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1 -t U10" --out <scratch>/mutants-removal
red: the cases failed against the mutation (exit 1) (9.9s)
agentic mutate src/renderer/update.ts --replace '  await handedOverBeforeEnd();' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1 -t U10" --out <scratch>/mutants-update
red: the cases failed against the mutation (exit 1) (8.6s)
```

**The new cases of U2, U3 and U9 were seen red at `28eb89d80` against breaks of the units of phases 1 and 2 they hold, each after the end and at the line that reads the edit coming back.** The daemon's read of its store at its start, `src/daemon/unsaved-edits.ts#UnsavedEditStore` (its constructor), broken so that it keeps no edit it read, failed the restart's case at the wait for the daemon keeping the edit and the killed daemon's case at the file drawn. The window's read of the kept edit as the Files tab starts, at `src/renderer/files-view.ts`, broken so that it asks nothing, failed U2's case at the file drawn after the second start. The harness's folders were broken back to a `mkdirSync` that fails where the folder stands, and U2's case failed at its second start with `EEXIST`.

```
agentic mutate src/daemon/unsaved-edits.ts --replace '      else this.held.set(Number(id), { path: edit.path, edit: null });' '      else void edit;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t U3," --out <scratch>/mutants-store
red: the cases failed against the mutation (exit 1) (71.5s)
agentic mutate src/renderer/files-view.ts --replace '    readKept(workItem.id, (answer) => takeBack(current, answer));' '    void takeBack;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t U2" --out <scratch>/mutants-files-view
red: the cases failed against the mutation (exit 1) (40.1s)
agentic mutate test/built-app.ts --replace ... (2 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1 -t U2" --out <scratch>/mutants-harness
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.5s)
```

Each call of more than one pair printed that its cases passed against the file as it stood. No case of an earlier phase's file was changed but `apps/desktop/test/unsaved-edit-kept.test.ts`'s setup: its client of the daemon attaches through `attach`, which a case calls again after the daemon it attached to ended, and the app starts with the main process's inspector open.

**The runs of the phase's *Verified by* cell, in `apps/desktop` unless named, with the last lines each printed.** The cases of U2 and U3 are the cell's runs on the real path: the built app quit through the main process's own quit and started again on the same folder of user data, and the daemon ended under the app, by the dialog's restart and by `SIGKILL`, each with no stand-in. The case of the update's word runs the window against a stand-in for the main process's handler of the restart, so it holds the window's order alone, and `gaps.md` *Not verified* names the rest.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts      (at bcedddb68)
      Tests  18 passed (18)
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts      (at bcedddb68)
      Tests  18 passed (18)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts test/view-unsaved-edits.test.ts test/daemon-restart.test.ts test/update-app.test.ts      (at 28eb89d80)
 Test Files  1 failed | 3 passed (4)
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts      (at 28eb89d80)
      Tests  24 passed (24)
pnpm run typecheck      (at bcedddb68)
> tsc --noEmit
(the last line, with exit 0)
node scripts/documents-check.mjs      (from the repository's top, at bcedddb68)
The documents' leg passed: 8 documents, each with its Korean twin.
```

The failed file of the run of four is `test/unsaved-edit-kept.test.ts`, whose five new cases failed after the case of the refused letting go, as *Decisions* states; `bcedddb68` repairs it and the two runs above it pass at that commit. `test/view-unsaved-edits.test.ts`, `test/daemon-restart.test.ts` and `test/update-app.test.ts` passed in it, and no file of `src` changed after it.

`node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths printed 87 files. This is the plan's last phase, so of that class the cell's files named by name ran above. The rest, the built-app batch of `test:app` among them, is the broad run's, whose command, `node scripts/gate.mjs`, runs every test file at the work item's first gate (`docs/testing.md` *The runs of a work item*); `test/daemon-restart.test.ts` and `test/update-app.test.ts`, which press the changed dialog and word, and the two tree-wide cases ran here as well. The screenshot run, which the broad run does not take, is the cell's heavy command for the phase's paths under `apps/desktop/src/renderer/`. It wrote 176 shots. The phase changes nothing the window draws, only when an end goes, so no shot was opened and none is committed.

```
OWLERY_BACKGROUND=1 pnpm run screenshots      (at bcedddb68)
      Tests  1 passed (1)
```

No `Fast checks` key stands in `agentory/config.json`, so no such run was taken.

**After round 1, a case of the built app runs "Quit Owlery Completely…" with an unsaved edit, which `gaps.md` *Not verified* had read and not run.** The orchestrator asked for it after round 1's fix pass. `00df820d8` adds it as the last case of `apps/desktop/test/unsaved-edit-kept.test.ts`. The case types an edit and holds the next hand-over in the page. It then chooses the menu's entry `quit-completely` in the main process and presses the dialog's button. After 500 ms it reads that the daemon still runs, lets the hand-over go, and waits until the app and the daemon have ended. A third start of the app on the same folder of user data then starts a daemon, which reads the store at its start, and the case reads the edit coming back with the text typed last. The press runs with no stand-in: the menu's click, the dialog, the main process's stop of the daemon and its quit (`apps/desktop/src/main/daemon-control.ts#daemonControl`). So the run is on the real path. The second start, the one of U2's case, now opens the main process's inspector too, because the menu's entry is reached through it. The grounds are U2 and U10 of `frame/design.md`.

A break of the hand-over on the quit's path alone was red under the new case, at the read that the daemon still ran after 500 ms. The same break survived the restart's case, so that case did not hold the quit's path. Both ran at `00df820d8`, in `apps/desktop`; `<scratch>` is the crafter's scratch folder of this run.

```
agentic mutate src/renderer/removal.ts --replace 'void handedOverBeforeEnd().then(async () => {' 'void (then === "quit" ? Promise.resolve() : handedOverBeforeEnd()).then(async () => {' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t "Quit Owlery Completely"' --out <scratch>/mutants-quit
red: the cases failed against the mutation (exit 1) (7.9s)
agentic mutate src/renderer/removal.ts --replace (the same pair) --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t "Restart Daemon"' --out <scratch>/mutants-quit-restart
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (7.7s)
```

The runs of the cell over that commit, in `apps/desktop`:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts      (at 00df820d8)
      Tests  19 passed (19)
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts      (at 00df820d8)
      Tests  19 passed (19)
pnpm run typecheck      (at 00df820d8)
> tsc --noEmit
(the last line, with exit 0)
```

The same spawn measured the cost of a hand-over of a text near the bound, with a probe file that ran once and was removed. `gaps.md` *Not done* holds the readings.
