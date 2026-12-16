# Review round 6: 1797363382-run-near-the-usage-limit

```iadd
target: 35b925f59, fixes 22a3c9c71..35b925f59
```

This verifying round read round 5's record first, then issue #74 through `gh issue view 74` and `routing.md`. The range holds one merge of the release branch, `e2603d937`, so the round reviewed as `skills/code-review/merge-round.md` states. It read the merge's resolution with `git show e2603d937`, which prints sixteen files, and the branch's own commits in the range, which change records alone: `e9d99e59c` (round 5's record and *Scope* item 5), `c5e4d0001` (the real-path run of "Start now", Q2, `gaps.md`, `trail/gate.md`), `20d78f35c` (`trail/phases/base-merge-2.md`) and `35b925f59` (the fold of `frame/plan.md` onto the root's cut). It held this work's diff against the merged tree: for each file of `git diff a4625dfdb 35b925f59`, the lines this work adds and removes were set beside those of `git diff 3ed0c3483 c5e4d0001`, its diff before the merge. They match in every file but the thirteen the merge's resolution wrote, and each of those was read.

Round 5's one finding stands closed `deferred #1347`. The unit it names, the catch of `UsageHoldSubject.turn` in `apps/desktop/src/daemon/daemon-usage-hold.ts`, is not changed by the range, so this round does not write it up again.

Carried from rounds 1 to 5 and not established again: the stage 1 answers for this work's code outside the merge's resolution, round 1's six breaks, and where each subject of the work lives, except the root's wiring, which this round read again. Every verdict below on the merge is this round's own.

## Findings

## Confirmations

What matched: the change still does what issue #74 asks after the merge. The hold on the usage limit is built once, as `DaemonParts.usageHold`, at the end of `wireChain` after `parts.chainRun` (`apps/desktop/src/daemon/daemon-wiring-chain.ts:68`). The root calls `wireChain` before `wireClients` (`apps/desktop/src/daemon/daemon.ts:238`), so the hold still stands after the chain's run and before the table of the handlers, as it stood in the root at `c5e4d0001`. Its turn at the daemon's start, `turnSoon` in its constructor, reaches `parts.clientsSubject` only through an arrow called later. The table reaches it as `usageHold: parts.usageHold` (`apps/desktop/src/daemon/daemon-wiring-clients.ts:12`, `apps/desktop/src/daemon/daemon-handlers.ts:161`). The chain stage takes `accounts` and `machine` (`daemon-wiring-chain.ts:28`), which `ChainStageUses` asks for (`apps/desktop/src/daemon/daemon-chain-stage.ts:80`), and the prerequisites take `startResting` (`daemon-wiring-chain.ts:43`). `git grep -n 'startBuiltAfter\|startResting' -- apps/desktop docs` finds no caller of the old name. The stages #71 adds for the writing a person hands to the crafter run through `runStage` as fix passes (`apps/desktop/src/daemon/daemon-chain-run.ts:405`, `:490`), so the hold reads before them too. Executed and read.

What matched: what worked before still works on both sides of the merge. The rule of a line's state holds both new rows in their places: row 9, `working`, `usage`, after `between`, and row 14, `waiting`, `wrote`, after `lapsed` (`apps/desktop/src/shared/line-state.ts:126` to `:144`, the code at `:169` and `:178`). `LineWhy`, `LINE_WHY` of `apps/desktop/src/daemon/last-look.ts` and the `WORDS` of `apps/desktop/test/line-state.test.ts` each hold both names. The table `ORDER` of that test holds 23 rows, and its case titles number them `index + 1`, so each title's number is the number the doc gives. `docs/product.md` *Foundation* and its Korean edition hold #71's sentence on a person's writing and this work's words on a chain that waits for its usage limit. Read.

What matched: each citation of a row's number of the line-state rule names the row it means. The search `git grep -n -E 'rows? [0-9]+' -- apps/desktop/src apps/desktop/test docs` printed 377 lines, and each line of `apps/desktop/src` and `docs` was read. The rule's rows are cited at `line-state.ts:85` (15 to 18 and 20, the pull request's rows), `:102` (14, `wrote`), `:145` to `:150` (the rows of `since`: 9 for `Chain.since`, 14 for `CommentEvent.since`, and 6, 8, 10, 11, 12, 21 and 22 for the pane's time), `apps/desktop/src/renderer/view/notifications.ts:82` (15 to 20, `checks` to `pull-request`), and `apps/desktop/src/renderer/view/summary.ts:53` (13 `lapsed` and 17 `merged`) and `:142` to `:146` (5 `took`, 21 `reviewed`, 22 `pane`, 23 asleep). Each number matches the list at `line-state.ts:126` to `:144`. The lines of `apps/desktop/test` the search printed cite acceptance rows of other frames, and none cites `lineState`. A second search for a row's number at a line's end, `git grep -n -E '(\brows?|row)$|lineState`,?$'`, and one for ordinals, `ninth` to `fourteenth`, found no other citation of the rule. The search is a sample: a citation in other words, such as "the row after `lapsed`", escapes it. Executed.

What matched: the tests protect the placement. The round broke three seams of the resolution, one at a time in its own clone, and each run failed (`## Probes`). `trail/phases/base-merge-2.md` claims three other breaks: the handler table's entry, the prerequisites' `startResting`, and the chain stage's `machine`. The round ran the first of them again, and it was red as claimed. The other two were read as claims, since each replaced text is one arrow of `wireChain` and the case files the claim names run the real daemon.

What matched: the views this work commits, `held` and `machine-hold`, draw what they drew before the merge, in every theme and appearance. The round ran the screenshot run alone for those two views, compared each of the twelve new shots with the committed one, and read the region where they differ (`## Probes`). The differences are the run's own: the reset time, the hashes of the scene's commits, the temporary folder's name in the row "Worktree" and in the status bar, with the line it wraps at, the frame of the desk theme's turning mark of a working line, and, in `night-watch-dark-machine-hold.png`, the dialog's scroll bar, which the committed shot caught while it showed and the new one after it faded. No shot differs in what the view draws.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by 12 lines on `UsageHeld` and the end of the run "Start now" began, both acts of the chain's run, and the range does not change it.

One subject: `apps/desktop/src/renderer/index.html` grew by the hold's place, its style and its dialog, and stays the window's page of markup and style, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names. The range adds no line of this work to it: the 23 lines the range adds are #71's, which the merge brought.

One subject: `apps/desktop/test/screenshots-views.ts` grew by 7 lines that scroll sidebar rows into sight and the list to its top, and by the type import of `HeldView`, each a step of the views it already draws. The merge's resolution added the import of #71's `commentViews` beside this work's import.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` no longer names `apps/desktop/src/daemon/daemon.ts`, since the root holds no line of this work after the merge.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged. They are the six lines of rounds 3 to 5, and the merge's resolution of `line-state.test.ts` prints none:

- `paired bodies apps/desktop/test/machine.test.ts:271` and `:291`: the case at 291 stands. It pins `usageHold` kept in `limits.json` under its own key and read back, and the case at 271 pins `heavyCommands`, each a member of the store's list of caps.
- `paired titles apps/desktop/test/machine.test.ts:271` and `:281`: both cases stood before this work, which changed only their expected objects.
- `paired titles apps/desktop/test/accounts.test.ts:189` and `apps/desktop/test/machine.test.ts:312`: two stores, the accounts and the caps; this work changed only the expected object of 312.
- `paired titles apps/desktop/test/line-comments.test.ts:170` and `apps/desktop/test/machine.test.ts:312`: two stores, the comments and the caps.
- `paired titles apps/desktop/test/machine.test.ts:312` and `:357`: the caps' store and the measures' store, a pair that stood before this work.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: it stands, since `screenshots.ts` reads `VIEWS` itself to name each shot.

The records the range changed were read against the merged tree. The two placement sentences of `frame/plan.md`, the file list's line and row 30 of *Alternatives considered*, name the record, the two builders and the members the merge wrote. Each `from:` of `## Rule changes` stands once in the release branch's edition at `a4625dfdb`, and each `to:` stands in the target's, so #71's change of the product paragraph left this work's operations whole (`## Probes`). The row of `gaps.md` on the second and third *Done when* items left as two rows, one `closed` and one open, which keeps the item.

The doc of `VIEWS` at `apps/desktop/test/screenshots.ts:11`, which lists the views a run captures, names neither this work's `held` and `machine-hold` nor #71's `pull-request-comments`, as `trail/phases/base-merge-2.md` says. Its reader is whoever next edits the screenshot files, and no party acts on it at a step, so the round opens no finding for it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code hands over a limit value of status `rejected` before it ends a turn the usage limit stopped. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q1 | the owner |
| The run on the real path of the issue's second *Done when* item, a held chain that starts by itself at its reset. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q2 | a person, as Q2 names |
| The orchestrator's run of "Start now" on the real path, which `gaps.md` closes. The round read the row and ran nothing of it. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* | the orchestrator, whose run it is |
| Whether the case that opens "starts each such chain where nothing holds it any more" fails again slowed, and why; carried from round 4. The round did not run it slowed. | `apps/desktop/test/daemon-usage-hold.test.ts` | the orchestrator, by the broad gate |
| The request's turn starts a chain resting on its request's hold without reading whether its pull request merged. It is the base's code, outside this work, carried from round 3. | `apps/desktop/src/daemon/request-hold.ts` (`startsAtTurn`), `apps/desktop/src/daemon/daemon-chain-start.ts` (`startRequest`) | the orchestrator, to file as an issue where it has not |
| The suite and the typecheck are `unverified` at `35b925f59`. `trail/gate.md` records a broad run at `e9d99e59c`, before the merge, and `trail/phases/base-merge-2.md` claims a typecheck and a run of 363 files on the resolved tree; the round read both as claims and ran no broad gate. | `agentory/threads/1797363382-run-near-the-usage-limit/trail/gate.md` | the orchestrator, by the broad run after the merge |

This round leaves nothing open. Next come the orchestrator's runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the repository's top | exit 0; it named `daemon-chain-run.ts` (917, 905 at the merge base), `renderer/index.html` (1935, 1908) and `test/screenshots-views.ts` (869, 862) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the repository's top | exit 0; the six lines judged above |
| For each path of `git diff --name-only a4625dfdb 35b925f59 -- apps docs scripts`, the added and removed lines of that diff against those of `git diff 3ed0c3483 c5e4d0001` for the same path | they differ in `daemon-parts.ts`, `daemon-wiring-chain.ts`, `daemon-wiring-clients.ts`, `last-look.ts`, `notifications.ts`, `summary.ts`, `line-state.ts`, `protocol-work-item.ts`, `line-state.test.ts`, `screenshot-command.test.ts`, `screenshots.ts`, `docs/product.md` and `docs/product.ko.md`, the files the resolution wrote, and in no other; `daemon.ts` leaves this work's diff |
| For each operation of `## Rule changes`, `git show a4625dfdb:<file> \| grep -c -F '<from>'` and `git show 35b925f59:<file> \| grep -c -F '<to>'` | each `from:` stands once in the release branch's edition, and each `to:` once in the target's |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts` in `apps/desktop` of `<breaks>`, a clone of the branch at `35b925f59` in the round's scratch folder, with `usageHold: parts.usageHold` of `daemon-wiring-clients.ts` replaced by a stand-in whose `startPastHold` does nothing | 4 of 12 failed, each a case that presses "Start now", each timed out waiting for the answer to its `startPastHold` |
| The same command, with the usage hold's `startResting` in `daemon-wiring-chain.ts` replaced by `async () => undefined` | 11 of 12 failed; the cases of the turn timed out waiting for the chain to run to its end or to stop, its line still `working`, `usage` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts test/daemon-usage-hold.test.ts` in the same clone, with the chain stage's `accounts: parts.accounts` in `daemon-wiring-chain.ts` replaced by a store that lists no account | 21 of 24 failed, the hold no longer holding at 95% in each; each break was restored before the next |
| `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<shots> pnpm run screenshots` in `apps/desktop` of `<clone>`, a second clone at `35b925f59`, with `wanted` of `test/screenshots.test.ts` narrowed to the views `held` and `machine-hold` for the run and restored after it; `<shots>` is a folder of the round's scratch folder | the 12 shots were written; the case then failed at `screenshots.test.ts:311`, which counts the calls of `gh issue list` that the views left out make, so its failure is the narrowing's. A first run over every view of every theme was stopped before it started, while it waited for the machine, since its 492 shots exceed the case's limit of 300 s |
| `magick compare -metric AE -fuzz 2%` of each new shot against the committed one, and a look at each difference image of `night-watch-dark-held.png`, `night-watch-dark-machine-hold.png` and `desk-dark-held.png` | every pair differs only at the reset time, the commits' hashes, the temporary folder's name, the desk theme's turning mark and the dialog's fading scroll bar, as the confirmation above lists |
