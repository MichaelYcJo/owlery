# Review round 2: 1798364832-a-held-press-is-not-lost

```aicd
target: 8229847da, fixes 648d4386d..8229847da
```

## Findings

This round opens none.

## Confirmations

```aicd
confirms: round-1#1
```

What holds: the case at `apps/desktop/test/held-dialogs.test.ts:312` has the daemon's `started` and the pane's first words arrive during a press. It reads the words in the terminal after the press. This round took `joinSignIn(...)` out of `HANDLERS.started.joins` again, and the case failed at its wait for those words.

```aicd
confirms: round-1#2
```

What holds: the comment at `apps/desktop/src/renderer/view/records.ts:15` now names the lists held as the request was sent, and for later lists the ones held as the answer was taken. `afterRegistration` hands over the first and `takeLateRegistration` the second, at `apps/desktop/src/renderer/form.ts:119` and `apps/desktop/src/renderer/form.ts:470`.

What matched: a refusal of the publish, of the workflows' mark or of the settings that comes for a closed dialog is said in the status line, before the event of the close and after it. The handlers are `apps/desktop/src/renderer/publish-draft.ts:97`, `apps/desktop/src/renderer/adoptions.ts:304` and `apps/desktop/src/renderer/app-settings.ts:301`. The case at `apps/desktop/test/held-dialogs.test.ts:334` hands over both orders.

What matched: a dialog that closed and opened again takes no refusal of its earlier opening. Each opening lets the earlier requests go, so the refusal reaches the status line, and the new opening shows no refusal that is not its own. The page held the sentence once in each of the probe's five states, so nothing says it twice. The dialog that opened again reads its facts anew and shows none of the earlier press, so the status line is the place for it.

What matched: a Save of the settings whose dialog is cancelled before its request goes out, which happens while the app's own process still answers, has its refusal said too. Before the fix such a refusal was said nowhere, since the request joined the dialog's after the event of the close.

What matched: the fix diff adds no seam beside the one round 1 named. The three handlers answer whether they took the refusal to the handler of `error` as before, and the build's break of each line stands in the close of round 1.

What matched: the sentences of `changelog.md`, of both editions of `docs/architecture.md`, and of the comments of `answers.ts`, `draws.ts`, `press.ts` and `renderer.ts` under `apps/desktop/src/renderer/` agree with the code at the target, each read beside the handler or the hold it speaks of. The one sentence of `gaps.md` that does not is under `## Nits`.

The line `unasserted` of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, on the case at `apps/desktop/test/held-dialogs.test.ts:312`: the case stands. Its assertion is its last wait, which fails where the words never come, as the break above showed.

Cases that drive another program:

- `apps/desktop/test/held-dialogs.test.ts` "writes what a sign-in's pane printed during a press once the press ended": the press at line 320 stands on the page's own request, shown reached by the wait at line 319; the read at line 330 is a wait of its own, and the click at line 329 stands on the dialog closed, shown reached by the wait at line 328.
- `apps/desktop/test/held-dialogs.test.ts` "says in the status line what the daemon refused of a press whose dialog closed since": the refusals at lines 381 and 384 stand on the page's own request, shown reached by the wait at line 380, and the second on the event of the close too, shown reached by the promise at line 383; the read at line 386 stands on the evaluation before it, which ends once the refusal is taken.

## Nits

| What differs | Location |
|---|---|
| The row says that a refusal between a dialog's close and the event of that close is lost in three dialogs. The dialog that carries a decision to an issue loses one as well: `takeCarryRefusal` and `takeCarried` ask `openOn` of `apps/desktop/src/renderer/carry.ts:158`, which reads what the dialog holds and not whether it is open. The text for the row is: "A refusal of a press that arrives between a dialog's close and the event of that close is lost in these dialogs: the settle of a release's records, the carry of a decision to an issue, the change of a pane's account and the rename of a pane. The settle drops it, the carry forgets it at the event unless GitHub may hold the issue, which its next opening says, and the two of a pane write it into the closed dialog. A press that closes a dialog gave the event first each time review round 1 pressed, so no person was seen to lose one. `takeSettled`, `takeCarryRefusal`, `takeCarried`, `takeAccountChange` and `takePaneName` stand as they were, since the fix pass of that round was asked for the publish, the shared workflows and the settings alone." | `gaps.md` `## Not done`, the row on a refusal between a dialog's close and its event |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the files that read the change and that no phase or fix pass ran pass at the target | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `agentic mutate src/renderer/renderer.ts --replace "      joinSignIn(message.requestId, message.session.id);" "" --tests "node scripts/test-in-electron.mjs test/held-dialogs.test.ts -t S11 --bail 1" --timeout 0` | Red: "writes what a sign-in's pane printed during a press once the press ended" failed at its wait for the pane's first words in the terminal. |
| `node scripts/test-in-electron.mjs test/test_tmp_reopened.test.ts -t zz-probe`, a refusal of an earlier opening handed to the publish dialog, the shared workflows and the settings opened again, to the publish dialog closed and opened again in one task, and to the settings cancelled before the request went out | Exit 0. In each of the five states the status line held the sentence, the dialog's refusal was empty, and the page held the sentence once. |
| `node scripts/test-in-electron.mjs test/test_tmp_carry_gap.test.ts -t zz-probe`, a refused carry before the event of its dialog's close and after it | Exit 0. Before the event no place of the page held the refusal, nor did the next opening of the carry. After it the settle's dialog said it. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | One line, judged above. |
