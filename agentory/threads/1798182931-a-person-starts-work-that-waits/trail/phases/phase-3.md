# Phase 3: 1798182931-a-person-starts-work-that-waits

## What this phase found

**The ids phase 4 presses and reads**, all in `apps/desktop/src/renderer/index.html`. This is the row of `frame/plan.md` *Alternatives considered* that left them to the build.

- The place is `#view-wait`, between `#view-usage-hold` and `#view-chain`. Its sentence is `#wait-says`, its list `#wait-issues` with one `li` for each issue, its buttons `#wait-without` and `#wait-stop`, and its refusal `#wait-refusal`.
- The dialog is `#without-dialog`. Its rows are `#without-issues li`, each with a box `input[data-issue="<N>"]`. What changed under it is `#without-changed`, the field "Why" `#without-why`, the refusal `#without-error`, and the buttons `#without-cancel` and `#without-submit`.
- The dialog opens at a press of `#wait-without`, with the keyboard in `#without-why` and "Start" off until grounds are typed.
- A stored chain with no `waitsFor` draws no place. The list comes with the daemon's first read of the wait after it starts, so a view waits for `#wait-issues li` before it presses.

**What the press decides by, and what the step after it decides by.** Judged against H1, H2, H4, S5 and S7 in `frame/design.md`.

- The place and the dialog read one list, `Chain.waitsFor` as the window holds it (`apps/desktop/src/renderer/view/wait.ts`). "Start" sends the checked rows as they are drawn. The daemon then judges each issue against the plan's block and the wait in the worktree's turn, as phase 2 left it.
- The open dialog follows the list. An issue that left goes and is named, one that joined stands unchecked, and a wait that ended is said, with "Start" off. The checks and the grounds stay.
- A press sent before the window heard of the change is refused in the daemon's words. The dialog stays open with the grounds, and its list is the new one.
- A refused "Stop" stands in the place, also where the wait has ended and nothing else stands there. A later wait of the chain drops it. Where the person has left the view, it goes to the status line.

**A stop in the moment a chain comes to rest.** The refusal said that the chain waits for nothing, which was false. The stop now waits for the run that stored the rest to end, and is judged after it (`apps/desktop/src/daemon/daemon-wait-word.ts`, `restSettled`). It waits outside the queue of the repository's changes, since the end of the run may take that queue. The word of "Start without…" waits in the same way.

**A person's own stop raises no notice.** The mark is `Chain.stoppedByPerson`, one optional member beside `waitsFor`. It stands on a stopped chain alone, the store keeps it through a restart, and the window's notice of a stopped chain passes such a chain by. The work item's line still says "Needs you", since the chain goes on only by the person.

**Choices the frame left open.**

- The buttons stand under the words at the right, not at the end of the sentence. In a column of 488 px the sentence of three issues takes three lines, and beside two buttons it would take more. The words scroll past ten lines and the buttons stay. The place and the dialog were looked at in a window of 1,230 px, the dialog also at a height of 330 px, where it scrolls to its buttons.
- Where the place goes with the keyboard on one of its buttons, the keyboard goes to the right column `#view-facts`. It does not go to "Continue chain", which a second press of the same key would press and so undo the stop. The column takes the keyboard only then.
- The sentence at the inspection's foot is not drawn while the place says it.
- `apps/desktop/src/renderer/renderer.ts` stays under its bound with the two calls it gained, so no unit moved.

**The frame's lines this phase wrote again.** H4 states the wait for the run and the mark. `## Rule changes` holds the row *The wait of a chain* as built, and gained a change of the row *The inspection's place* in each language, which said that the chain's sentence always stands there.

**The run on the real path.** `apps/desktop/test/wait-app.test.ts` starts the built app on a repository whose two work items rest on the wait. It reads the issues in the view, takes one out with grounds, reads the commit's two files and the line of `routing.md`, takes the last one out with the keyboard alone, and reads that the chain started and ran its build. The build's session is a stand-in that fails, so the chain then stops. A second client of the daemon stands for another window. It also ran with `OWLERY_TEST_SLOW=1`, and passed.

**A file that failed once.** `apps/desktop/test/file-edit.test.ts` failed 17 of its 25 cases in the run of the whole set. In the first of them a press and its release reached a row of the files' tree and no click did, and the later ones stood behind the dialog that case left open. It passed alone, and twice beside three other files of the built app. What kept the click was not found.

**Mutations.** Each was run with `agentic mutate` in `apps/desktop`. One survived at first, the keyboard where the dialog closes over a place that went. A case holds it now.

```
agentic mutate src/renderer/wait.ts --replace 'keyboardColumn().focus({ preventScroll: true });' 'return;' --tests "node scripts/test-in-electron.mjs --bail 1 test/wait-app.test.ts"
red: the cases failed against the mutation (exit 1) (48.3s)
```

These were red in the same way: the stop that does not wait for the run, the mark not set, not stored, and not read by the notice (by its own case and in the built app), a refusal kept over a later wait, a joined issue checked, the sentence said twice, the dialog not drawn again with the lists or after a refusal, the keyboard where the place goes, a refused stop not taken, and "Start" sending each row whether checked or not.
