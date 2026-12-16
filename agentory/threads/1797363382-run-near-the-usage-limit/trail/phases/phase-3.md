# Phase 3: 1797363382-run-near-the-usage-limit

## What this phase found

**The frame holds as its correction rows correct it.** The newest correction row of `frame/plan.md` *Judgments of the run* takes the list of accounts with room into this phase, and the phase built it. *Scope* item 7, the window's files of item 6, H5, and the window's parts of S1, S8 and S14 were built as stated. Rows 12, 22 and 28 of *Alternatives considered* were kept. Each coordinate the phase reads, G8, G9 and G10 of `frame/design.md`, matched the tree at the phase's base, `965ff91b7`.

**Departure from S8: after a stage ended at the usage limit, the dialog of "Start now" names the account and the reset time, and not the window or its share.** The dialog shows the chain's sentence as the daemon wrote it (`renderer/view/usage-hold.ts#usageHoldDialog`). A hold before a stage words that sentence with all four values (`daemon/usage-hold.ts#heldSays`). A limit end words it with the account and the reset time alone (`daemon/usage-hold.ts#limitEndSays`). The window does not compute the values again, because the daemon resolves the held account through the role adapter's features (G11), which the window does not hold, so a second reading could name another account. Judged against `frame/design.md` S8 and G11. The framer and the proofer read this.

**Gap filled: the sentence at the inspection's foot is empty while the chain rests on the usage limit** (`renderer/view/facts.ts#chainSays`). The hold's place above the list of the daemon's chain says the same sentence with "Start now", and the frame names no change of the foot. Without this, the view would show the sentence twice. Judged against the `add` of `docs/design.md` *Components and their states* in `## Rule changes`, which puts the sentence in the hold's place. The proofer and phase 4's screenshot steps read this.

**Gap filled: which accounts the dialog lists as having room.** The correction row says "the accounts whose fullest window stands under the threshold". `renderer/view/usage-hold.ts#roomAccounts` leaves out three kinds of account. It leaves out the account the chain is held on, resolved as the work item's sessions resolve it (`accountFor`). It leaves out an account with no window that has not reset and holds a share, since no value says it has room. It leaves out an account any of whose windows that has not reset names its limit reached, since that window holds a stage as the share does (`daemon/usage-hold.ts#holds`). The threshold is the person's share, else the daemon's proposal, else 90 (`usageThreshold`). An entry reads `<name>, <window> at <share>` with a button "Choose", which closes the dialog and opens the work item's account dialog with that account chosen (`work-item-dialogs.ts#openAccount`). Judged against the correction row and `frame/design.md` *What the daemon could do beyond the issue*, first item. The proofer reads this.

**Gap filled: the line of a headless session whose stage ended at the usage limit says "Usage limit" with the mark of a wait** (`renderer/view/facts.ts#headlessLines`). `HeadlessMark` gained `waiting`. The line finds such a session through the stage's `headlessId`. Its error stands under it as a failed session's does. Judged against *Scope* item 7, which names "the word of such a stage in the lines of the daemon's chain". The proofer reads this.

**The line state's rows after row 8 moved down by one.** The row `working`, `usage` is row 9 of `shared/line-state.ts#lineState`. The comments that cite rows by number were rewritten: `line-state.ts#pullRequestRow` and `lineState`'s own `since`, `renderer/view/notifications.ts#BRANCH_ROWS` and `renderer/view/summary.ts#inspectionSinceLook`. The census: `git grep -n 'rows 1[0-9]\|row [0-9]* of\|lineState`, row'` over `apps/desktop/src` prints only those three places, each with the new numbers. `daemon/last-look.ts#LINE_WHY` gained `usage`, since its `Record<LineWhy, true>` asks for each row, so a look keeps the row.

**No wiring line in `daemon.ts` or `renderer.ts`.** `apps/desktop/src/daemon/daemon.ts` stays at 1,000 lines: the phase changes no daemon wiring. `apps/desktop/src/renderer/renderer.ts` is unchanged too. `renderer/column.ts` draws the hold's place in `showInspection` and wires it in `initColumn`. The dialog's request goes through `dialog.ts#ask`, and the root's existing `done` and `error` handlers already pass every answer to `dialog.ts#answered`, which closes the dialog or shows the refusal in it.

**The built-app case found that a press of "New inspection" runs the broad gate before the hold holds the chain.** On a branch whose only change after the cleared inspection is a commit by hand, the chain owes the gate first, which runs no session (S3), and the hold holds the chain before the inspection. `apps/desktop/test/usage-hold-view.test.ts` asserts that order.

**Two cases of the built app read the window before the hold.** `apps/desktop/test/approval-line.test.ts` asserted that the list of the daemon's chain follows the column's text. The hold's place now stands between them, so the case reads both, each hidden and taking no height. `apps/desktop/test/machine-dialog.test.ts` listed five rows, and now lists the row "Hold runs at usage" too. With that row and the heavy commands listed, the dialog stands taller than the window. A press on a Save that the dialog's edge cuts was moved by its own focus, and its release landed beside it. The file's `save` now scrolls Save whole into sight before the press. A person meets the same in that state: a press on a cut Save scrolls the dialog and is lost. This is named in the hand-back for the orchestrator.

**A case written and removed in this phase.** Commit `ea8cb8abc` added a case of `renderer/view/machine.ts#capChanges` for the share at which runs are held, and `f71e13401` removed it. It passed against the base, and the cases of `apps/desktop/test/machine.test.ts` already hold the refusal it read. Judged against `skills/implement/SKILL.md` *A new test starts from its group*.

**Choices taken from `left to the build` rows of *Alternatives considered*.**

- Row 30: `daemon.ts` was not touched, as above.
- Row 31: the place's button says "Start now", titled "Start the chain before its account's usage limit resets". The dialog is headed "Start before the reset?". It shows the chain's sentence, then "A stage that reaches the limit ends. The chain then waits for the reset, and goes on from its last finished stage." The list of accounts stands under "Accounts with room" and "Choose one to run this work item under it. Nothing changes until you save." The dialog's main button says "Start now" and its other "Cancel". The approval line's note is "Usage limit", and the place's words to a pointer are "Ended at the usage limit". The line of the headless session says "Usage limit".
- Row 35, for phase 4's screenshot steps: the place is `section#view-usage-hold` (`aria-label` "Usage limit"), with its sentence in `#usage-hold-says` and its button `#usage-hold-start`. The dialog is `dialog#usage-hold-dialog`, its form `#usage-hold-form`, its heading `#usage-hold-head`, its sentences `#usage-hold-dialog-says` and `#usage-hold-past`, its list part `#usage-hold-room-part` holding `ul#usage-hold-room`, whose entries each hold a button with `data-account`, its refusal `#usage-hold-error`, and its buttons `#usage-hold-cancel` and `#usage-hold-submit`. The Machine dialog's row is `[data-cap="usageHold"]`, its field `#machine-usageHold`.
- Row 36: the comments that state which rows a line takes, or how a stage that ended at the limit reads, were rewritten in `apps/desktop/src/shared/line-state.ts` (`lineState`, `pullRequestRow`), `apps/desktop/src/renderer/view/line.ts` (`lineText`), `apps/desktop/src/renderer/view/approval-line.ts` (`byChain`, `approvalPlaces`), `apps/desktop/src/renderer/view/facts.ts` (`HeadlessMark`, `HeadlessLine.words`, `headlessLines`, `chainSays`), `apps/desktop/src/renderer/view/machine.ts` (`machineDialog`), `apps/desktop/src/renderer/column.ts` (its head, `showInspection`, `initColumn`), `apps/desktop/src/renderer/view/notifications.ts` and `apps/desktop/src/renderer/view/summary.ts`. The search was `git grep` of `between`, `stopped (`, `Gate failed`, `HeadlessMark` and the row numbers above, over `apps/desktop/src`, which is a sample.

**Rule changes.** This phase writes no operation of `frame/design.md` `## Rule changes`: `frame/plan.md` *Phases* gives *Scope* item 10 to phase 4.

**Each new or changed case that holds code standing before the phase was seen red** against `965ff91b7`. Each command ran in `apps/desktop`:

```
agentic red --from 965ff91b7 --tests "node scripts/test-in-electron.mjs test/line-state.test.ts -t 'usage'" src/shared/line-state.ts
agentic red: red (exit 1 with the paths as 965ff91b7 holds them, exit 0 at HEAD f71e13401; 0 of 1 paths did not stand at 965ff91b7, and 0 files of HEAD's were taken out; 102.1s)
```

```
agentic red --from 965ff91b7 --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts -t 'usage limit'" src/renderer/view/line.ts
agentic red: red (exit 1 with the paths as 965ff91b7 holds them, exit 0 at HEAD f71e13401; 0 of 1 paths did not stand at 965ff91b7, and 0 files of HEAD's were taken out; 2.0s)
```

```
agentic red --from 965ff91b7 --tests "node scripts/test-in-electron.mjs test/view-approval-line.test.ts -t 'Usage limit'" src/renderer/view/approval-line.ts
agentic red: red (exit 1 with the paths as 965ff91b7 holds them, exit 0 at HEAD f71e13401; 0 of 1 paths did not stand at 965ff91b7, and 0 files of HEAD's were taken out; 1.9s)
```

```
agentic red --from 965ff91b7 --tests "node scripts/test-in-electron.mjs test/view-line.test.ts -t 'place of the usage limit'" src/renderer/view/facts.ts
agentic red: red (exit 1 with the paths as 965ff91b7 holds them, exit 0 at HEAD f71e13401; 0 of 1 paths did not stand at 965ff91b7, and 0 files of HEAD's were taken out; 2.1s)
```

```
agentic red --from 965ff91b7 --tests "node scripts/test-in-electron.mjs test/view-machine.test.ts -t 'Hold runs at usage'" src/renderer/view/machine.ts
agentic red: red (exit 1 with the paths as 965ff91b7 holds them, exit 0 at HEAD f71e13401; 0 of 1 paths did not stand at 965ff91b7, and 0 files of HEAD's were taken out; 2.1s)
```

```
agentic red --from 965ff91b7 --tests "node scripts/test-in-electron.mjs test/last-look.test.ts -t 'state'" src/daemon/last-look.ts
agentic red: red (exit 1 with the paths as 965ff91b7 holds them, exit 0 at HEAD f71e13401; 0 of 1 paths did not stand at 965ff91b7, and 0 files of HEAD's were taken out; 2.3s)
```

The failing lines read the guard each case names: `test/line-state.test.ts:74` (the row of the order) and `:93`, `test/view-line-state.test.ts:49`, `test/view-approval-line.test.ts:468`, `test/view-line.test.ts:286` (the foot's sentence), `test/view-machine.test.ts:75` and `test/last-look.test.ts:410`. The headless line's part of the case of `view-line.test.ts` is held by the mutants of `facts.ts` below.

The built-app case was seen red against `965ff91b7` with the window's paths as that commit holds them:

```
OWLERY_BACKGROUND=1 agentic red --from 965ff91b7 --tests "node scripts/test-in-electron.mjs test/usage-hold-view.test.ts" src/renderer/column.ts src/renderer/index.html src/renderer/usage-hold.ts src/renderer/view/usage-hold.ts src/renderer/view/facts.ts src/renderer/view/machine.ts src/renderer/view/line.ts src/shared/line-state.ts
agentic red: red (exit 1 with the paths as 965ff91b7 holds them, exit 0 at HEAD f71e13401; 2 of 8 paths did not stand at 965ff91b7, and 2 files of HEAD's were taken out; 41.9s): a file HEAD holds under the paths did not stand at 965ff91b7, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The case imports neither file that did not stand, since the window's bundle loads them. Its failing line is `test/usage-hold-view.test.ts:137`, the wait for the hold's place, which the page at the base does not hold.

**Mutation claims.** The cases of `apps/desktop/test/view-usage-hold.test.ts` hold `apps/desktop/src/renderer/view/usage-hold.ts#usageHoldPlace`, `#usageThreshold`, `#reachedNow`, `#roomAccounts` and `#usageHoldDialog`. The mutants read every rest as the hold, ignored the person's share, gave 100 where the daemon sends none, read a reached window whatever its reset, listed accounts where the agent hands over no values, listed the held account, let a window at the share in, let a reached window in, held on the default account, ignored the threshold, dropped the window's name, and dropped what a start before the reset does:

```
agentic mutate src/renderer/view/usage-hold.ts --replace … (12 pairs) --tests "node scripts/test-in-electron.mjs test/view-usage-hold.test.ts --bail=1" --out "<scratch>/mutants-view-usage-hold"
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (10.6s)
```

The row of `apps/desktop/src/shared/line-state.ts#lineState` was broken by taking it out, by reading every rest as the hold, and by giving it no time; the cases of `apps/desktop/test/line-state.test.ts` failed:

```
agentic mutate src/shared/line-state.ts --replace … (3 pairs) --tests "node scripts/test-in-electron.mjs test/line-state.test.ts --bail=1" --out "<scratch>/mutants-line-state"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.1s)
```

The seams the phase touches were broken one by one, each under the cases of the module on the window's side. `apps/desktop/src/renderer/view/line.ts#lineText`'s words for the row, taken out:

```
agentic mutate src/renderer/view/line.ts --replace '(why === "stopped" || why === "usage") && chain' 'why === "stopped" && chain' --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (1.6s)
```

`apps/desktop/src/renderer/view/approval-line.ts#byChain`'s read of `reached`, taken out, and the place's state turned into a failure:

```
agentic mutate src/renderer/view/approval-line.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/view-approval-line.test.ts --bail=1" --out "<scratch>/mutants-approval"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
```

`apps/desktop/src/renderer/view/facts.ts#chainSays`'s empty sentence while the chain rests on the hold, taken out; `#headlessLines`'s word for the session of a stage that ended at the limit, never given; and that word given for every session of a stage:

```
agentic mutate src/renderer/view/facts.ts --replace … (3 pairs) --tests "node scripts/test-in-electron.mjs test/view-line.test.ts --bail=1" --out "<scratch>/mutants-facts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.8s)
```

`apps/desktop/src/renderer/view/machine.ts#machineDialog`'s row of the share, taken out, and drawn with no value a person set:

```
agentic mutate src/renderer/view/machine.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/view-machine.test.ts --bail=1" --out "<scratch>/mutants-machine"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
```

`apps/desktop/src/daemon/last-look.ts#LINE_WHY`'s row, taken out:

```
agentic mutate src/daemon/last-look.ts --replace 'between: true, usage: true, ' 'between: true, ' --tests "node scripts/test-in-electron.mjs test/last-look.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (2.2s)
```

The drawing and the presses of `apps/desktop/src/renderer/usage-hold.ts` were broken under the built-app case: the place's sentence emptied, the account dialog opened with no account chosen, the dialog's "Start now" sending nothing, the list of accounts always hidden, and the place always shown. Each failed the case:

```
OWLERY_BACKGROUND=1 agentic mutate src/renderer/usage-hold.ts --replace … (5 pairs) --tests "node scripts/test-in-electron.mjs test/usage-hold-view.test.ts --bail=1" --out "<scratch>/mutants-renderer-usage-hold"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (449.3s)
```

The seam of `apps/desktop/src/renderer/column.ts#showInspection` and `#initColumn` with the hold's module, each call taken out; the case failed at `test/usage-hold-view.test.ts:137` and `:139`:

```
OWLERY_BACKGROUND=1 agentic mutate src/renderer/column.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/usage-hold-view.test.ts --bail=1" --out "<scratch>/mutants-column"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (380.8s)
```

`<scratch>` is the build's scratch directory outside the repository.

**The phase's runs**, in `apps/desktop`. `node apps/desktop/scripts/tests-reading.mjs` with the 21 paths of `git diff --name-only 965ff91b7 f71e13401` printed 215 files: 160 of the layers `logic`, `process`, `daemon` and `pty`, and 55 built-app files. `test/view-usage-hold.test.ts`, `test/line-state.test.ts`, `test/view-line-state.test.ts`, `test/view-approval-line.test.ts`, `test/view-machine.test.ts`, `test/file-sizes.test.ts` and `test/citations.test.ts` stand among the first set, and `test/machine-dialog.test.ts` and `test/usage-hold-view.test.ts` among the second. At `f71e13401`:

```
node scripts/test-in-electron.mjs <the 160 files>
 Test Files  160 passed (160)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  2 failed | 46 passed | 7 skipped (55)
```

The two files that failed, `test/approval-line.test.ts` and `test/machine-dialog.test.ts`, read the window before the hold, as written above. Commit `8f7961571` changed them, and at that commit:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts
 Test Files  1 passed (1)
```

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-hold-view.test.ts test/approval-line.test.ts test/machine-dialog.test.ts
 Test Files  3 passed (3)
```

```
pnpm run typecheck
exit 0
```

The repository's `agentory/config.json` names no `Fast checks` key, so no such run was owed.

**The screenshot run shows no view this phase changed, so the phase commits no shot.** The run took every slot of the machine, at `8f7961571`:

```
OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots
 Test Files  1 passed (1)
```

Its views `night-watch-dark-machine.png` and `night-watch-light-machine.png` draw the Machine dialog from its heading down to the list "What ran" under the heavy commands. The dialog is taller than the window there, and the row "Hold runs at usage" stands below what the shot draws. No view of the run holds a chain resting on the hold. So phase 4's steps, which S16 and *Scope* item 9 give, have to scroll the Machine dialog to that row and add the held work item's view.
