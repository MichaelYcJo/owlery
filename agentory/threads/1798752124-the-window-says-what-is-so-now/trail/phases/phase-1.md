# Phase 1: 1798752124-the-window-says-what-is-so-now

## What this phase found

**What moved since the frame.** The frame was written at de02328f0 and the phase stands on dc6928846. Each statement of R9 and R10, and the two rows of *Removes* for this phase, stood as the frame names them. The connection to the daemon stands in `apps/desktop/src/renderer/connect.ts` since phase 2.

**Departures from the frame, each with its ground.**

- S6 names the settle, the carry and the two dialogs of a pane. A fifth dialog lost a refusal in the same way, the one that answers a question of the records (`apps/desktop/src/renderer/answer-row.ts#takeAnswered`), and it is changed with them, since *Scope* 1 gives the class and not the list.
- The carry and the answer of a row give their place back to the dialog of the settle at the event of their close. A refusal before that event is said after it, so it stands in the dialog of the settle as one that comes later does. It is not said in the status line behind that dialog.
- The row of `## Rule changes` on an answer said that the status line says what came of an answer whose opening is gone. With no form open, the view of a work item that was made comes in front, as S3 has it, and a `done` of the Accounts dialog is shown by the list and said nowhere. The row was rewritten with the rule in `docs/architecture.md`.

**Gaps of the frame filled.** *Scope* 1 and the scenarios are what each was judged against.

- An answer to a creation that is not the form's brings its view in front where no form is open, as before, and is named in the status line where one is.
- The sentences on earlier creations are said again once the form's own creation closes the form. Without that, the second work item's answer clears the sentence on the first in the same moment.
- A fetch of a base keeps its answer for the creation that waits on it, also where a later opening forgot the fetch. Before, that creation lost the sentence on a base that could not be fetched.
- A name typed on after "Rename" was pressed is not the name the request asked for, so that request's answer leaves the field. S5 speaks of other requests alone.
- A refusal in the Accounts dialog stands beside an earlier one and is cleared at the next press that asks the daemon, and no longer at the answer of another request.
- The start of a sign-in's pane took the keyboard from a name field. It now takes it only where no such field has it (`apps/desktop/src/renderer/sign-in-pane.ts#takeSignInStarted`).
- The end of an add that named no account is said in the status line where the dialog is closed. It was dropped.

**What a control decides by, beside what the step after it decides by.**

| The step | It decides by | The next step decides by |
|---|---|---|
| the answer to a creation is taken, once no press is held | whether the form is open then, and its opening | the lists, for the view that comes in front, read in the same task |
| a folder chosen in the system's dialog arrives | the opening whose button asked, and whether the dialog is open | the field's text, which the form reads at "Create" |
| an account's answer arrives | the request the field or the question sent last | the accounts of the daemon's next `accounts` |

**What the next phases need.** `frontDraws` stands, and `renderer.ts` takes a creation's answer whole inside it, the close of the form and the sentence of the status line among it, so phase 5 moves one call. `renderer.ts` holds 998 lines of the 1,000 it may.

**Mutation claims.** Every command ran in `apps/desktop` on the commits of this phase. `T` stands for `node scripts/test-in-electron.mjs --project app --bail 1 test/typed-stays.test.ts`. The output of each break names the case that failed, and each of the five cases failed under a break of its own.

```
agentic mutate src/renderer/creations.ts --replace <12 pairs> --tests "node scripts/test-in-electron.mjs --project logic --bail 1 test/creations.test.ts"
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (27.6s)
```

```
agentic mutate src/renderer/accounts.ts --replace <9 pairs> --tests "T"
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (84.5s)
```

```
agentic mutate src/renderer/accounts.ts --replace <2 pairs> --tests "T"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (27.3s)
```

```
agentic mutate src/renderer/form.ts --replace <4 pairs> --tests "T"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (96.5s)
```

```
agentic mutate src/renderer/tabs.ts --replace <2 pairs> --tests "T"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (89.8s)
```

One break each, of the seam in `renderer.ts` that keeps the view back, of `settle.ts`, of `answer-row.ts`, of `sign-in-pane.ts` and of the two refusals of `carry.ts`, each in a call of its own:

```
agentic mutate src/renderer/<file> --replace <1 pair> --tests "T"
red: the cases failed against the mutation (exit 1)
```

**What ran.** Each run took two files at most, and exited 0.

- `tsc --noEmit` and `node scripts/documents-check.mjs`.
- On the real path, the built app against its own daemon: `test/typed-stays.test.ts`, at full speed and slowed (`OWLERY_TEST_SLOW=1`), 5 cases each. In S1 and S2 a hook of git holds the creation. In S4 the case answers in the system's dialog's place, and in S5, S6 and the second half of S2 in the daemon's, so those hold what the window does with an answer and no more.
- The built-app files `work-item-form`, `held-answers`, `held-dialogs`, `work-item-form-choice`, `keyboard-place`, `theme-controls`, `carry-dialog`, `answer-dialog`, `settle-dialog`, `pane-tabs`, `dialog-keeps-place` and `menu-dialogs`: 150 cases.
- The files of the layers `logic` and `process` that `node scripts/tests-reading.mjs` prints for the change, with `accounts.test.ts` and `view-form.test.ts`.
- `node scripts/case-candidates.mjs --new origin/release/next` named the last case of `typed-stays.test.ts` as `unasserted`. It asserts that each dialog closed since.

Cases that drive another program:

- `apps/desktop/test/typed-stays.test.ts` "leaves the form of the next work item as the person types it": the press of "Create" stands on the plan of the typed name, shown reached by `formPlanOf` in `openForm`; the close of the first form on the worktree git made, by `worktreeMade`; the read of the form on the answer taken, by `says` of the status line's sentence; the press of the second "Create" on the same plan; the read of the status line on the second view in front, by the wait before it
- `apps/desktop/test/typed-stays.test.ts` "names the work item git refused to make": the same waits, the refusal by the wait on the status line; each answer the case hands over on the request sent, by `asked`
- `apps/desktop/test/typed-stays.test.ts` "takes a folder chosen in the system's dialog": the answer of the folder on the request in the main process, and the read of the field on the page told, each by a second request over the same channel, which is answered after it
- `apps/desktop/test/typed-stays.test.ts` "closes an account's name field": the first press on the list of the accounts, by the wait on its three rows; each later press by `BuiltApp.click`'s own wait on the control; each read follows an answer the case hands to the page in the same task
- `apps/desktop/test/typed-stays.test.ts` "says what the daemon refused of a press": the press of "Settle" and of a row on the plan read, by `settle`; the press of the carry on the request of its draft, by `asked`, and the draft handed over; the pane's menu on the tab drawn, by `tab`; each refusal on the request sent, by `asked`; the read on the sentence, by the wait before it
- none in `apps/desktop/test/creations.test.ts`: a module that touches no page; `apps/desktop/test/form-creations.ts`: a comment alone
