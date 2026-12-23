# Phase 3: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

## What this phase found

The frame holds, with the gaps below. The words of the dialog stand in `apps/desktop/src/renderer/view/carry.ts`, its page in `apps/desktop/src/renderer/carry.ts`, and the row's press in `apps/desktop/src/renderer/settle.ts`.

Departures from the plan's *Verified by* cell, each as the spawn asked:

- The built-app layer as a whole was not run. The files run are the two this phase changes, `apps/desktop/test/carry-dialog.test.ts` and `apps/desktop/test/settle-dialog.test.ts`, and four of those that read the dialogs or the window's message table: `dialog-foot.test.ts`, `menu-dialogs.test.ts`, `release-dialog.test.ts` and `records-dialog.test.ts` of the same folder. The rest is a row of `gaps.md`.
- The screenshot run was taken whole, and of its shots the views `settle` and `carry` were opened, the two whose shots this work item commits.

Choices the frame leaves open or does not name. The proofer reads each in the diff:

- The dialog of the carry takes the place of the dialog of the settle, which opens again at each close with the keyboard on the row's press. The grounds are the rule of `docs/design.md` that nothing opens over another dialog.
- What the person typed is kept for each decision past a close, until the decision is carried or the page loads again. The refusal of a moved checkout asks the person to open the dialog again, so without this the edit is lost (A7). A text the person did not change, and one they emptied, take the new draft's. The commit a person's text names is replaced by the new draft's. Where the record's own block changed meanwhile, a sentence in the place and form of the blocked one says so. No row of `docs/design.md` holds that sentence.
- An opened issue cannot be taken back. So Return in "Title" goes to "Body" and sends nothing, and Return in the empty field of an existing issue sends nothing. A Return that ends an input method's composition sends nothing and leaves the keyboard in its field.
- A text in the field of an existing issue that is no number turns the button off, so a mistyped number opens no issue.
- The window sends one carry of a decision at a time. While it waits, the fields take no text and "Cancel" reads "Close", since a close stops no carry that was sent. A dialog opened again meanwhile shows the texts that were sent. An answer that finds the dialog closed is said in the dialog of the settle where that stands, and in the status line otherwise.
- Where the issue was opened and its commit was not made, the issue's number is put into the field of an existing issue, so the next press opens no second one (A8).
- The fields keep their room while the draft is read, so "Cancel" does not move under the pointer.
- Every draw an answer of the daemon asks for, in the dialog of the settle too, goes through the hold of `apps/desktop/src/renderer/press.ts` (#1645). A row's press is off while the settle's own commit is awaited, since the dialog has to stay open for its answer.
- No sentence says that the carry waits on GitHub. The rule text gives the button's and the fields' states and no such sentence, and it was written word for word.

Places outside the policy root that list the parts of the settle's dialog, for the `left to the build` row on them: the headers of `apps/desktop/src/renderer/view/settle.ts`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-settle.ts` and `apps/desktop/test/settle-dialog.test.ts`, each changed. A search of `README.md`, `docs/` and `apps/desktop/` for the dialog's name found no other place that lists them.

In the commands below, `<pairs>` stands for the `--replace` pairs of the breaks the sentence before the block names. They ran one after another inside one launcher run that held one slot of the machine, because each run of its own waited minutes for the turn. In `apps/desktop/src/renderer/view/carry.ts` the breaks, each seen red, were each form of the number, where the fields' texts carry to, each state of the fields, the button and the refusal, and each part of what a dialog opened again holds:

```
agentic mutate apps/desktop/src/renderer/view/carry.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-carry.test.ts --bail 1" <pairs>
agentic mutate: 22 mutants, 22 red, 0 SURVIVED, 0 with no verdict (25.4s)
```

The decision a row names, and its absence from a daemon of an earlier build, were seen red:

```
agentic mutate apps/desktop/src/renderer/view/settle.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-settle.test.ts --bail 1" <pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.1s)
```

In `apps/desktop/src/renderer/carry.ts` the breaks were the hold of the draft's draw, the texts of a carry that waits, the keyboard at the opening and after a refusal, the read-only fields, the button, the fields' room, the close with the repository, the number of the opened issue, the kept texts, the commit sent, each Return, and each way an answer is told:

```
agentic mutate apps/desktop/src/renderer/carry.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/carry-dialog.test.ts --bail 1" <pairs>
agentic mutate: 21 mutants, 19 red, 2 SURVIVED, 0 with no verdict (383.7s)
```

The two that survived were the texts of a carry that waits, and the keyboard on "Cancel" at the opening. The case that opens one issue gained another decision's dialog in between and a read of the keyboard's place, and both were then seen red:

```
agentic mutate apps/desktop/src/renderer/carry.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/carry-dialog.test.ts --bail 1" <pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.4s)
```

In `apps/desktop/src/renderer/settle.ts` the breaks, each seen red, were the hold of the plan's draw, the keyboard's place after a draw and after a return, the row's press, the plan read again, and the two sentences of a carry:

```
agentic mutate apps/desktop/src/renderer/settle.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/carry-dialog.test.ts --bail 1" <pairs>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (201.4s)
```

The row's press while the settle's commit is awaited and after it, and the settle's own refusal, were seen red:

```
agentic mutate apps/desktop/src/renderer/settle.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/settle-dialog.test.ts --bail 1" <pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (24.1s)
```

The seams in `apps/desktop/src/renderer/renderer.ts` were the draw with the lists, the two answers, the two refusals and the two ends handed to the settle, each seen red:

```
agentic mutate apps/desktop/src/renderer/renderer.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/carry-dialog.test.ts --bail 1" <pairs>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (277.9s)
```

No case holds a press over the answer to a carry or to the settle's commit. Those draws go through the same hold as the two that a case holds.
