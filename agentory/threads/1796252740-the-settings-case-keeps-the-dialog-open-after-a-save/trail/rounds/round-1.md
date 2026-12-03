# Review round 1: 1796252740-the-settings-case-keeps-the-dialog-open-after-a-save

```iadd
target: 45b5a6eb against origin/release/v0.3.3
```

No frame stands, so the round held the build to `routing.md` and the issue's *Done when*, and to the policy documents. Carried, not re-established: the coordinates of #328's guard in `form.ts`, `work-item-dialogs.ts` and `records.ts`. Re-derived: every verdict below.

## Findings

### 1. The two new cases read the held event's state right after the dialog shows closed, and the event may not have come yet

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/terminal-basics.test.ts:451`, `apps/desktop/test/pane-tabs.test.ts:210`
evidence: read `apps/desktop/test/terminal-pane.ts:381`, `apps/desktop/test/built-app.ts:448`; executed 9 runs of `node scripts/test-in-electron.mjs test/terminal-basics.test.ts test/pane-tabs.test.ts` with `OWLERY_BACKGROUND=1`, all green, so the failure is not reproduced
```

Why it matters: both cases wait for the dialog to show closed, then assert at once that `late.delivered()` is `"held"`. `holdCloseUntilSent` sets `"held"` only when the page delivers the close event. The page delivers that event at a task after `dialog.close()`, and the build's own account of it is that it comes at the next frame (`phase-1.md`, 13 to 36 ms in its throttled runs). `BuiltApp.until` (`built-app.ts:448-455`) polls every 100 ms, so a poll can see the dialog closed before the event ran, and `delivered()` then answers `"waiting"`. The premise of #672 is that frames lag on the hosted runner, which is where the event comes latest. A lag long enough to reproduce the app's defect is also long enough to fail this line, with a message that names no cause. The issue's second *Done when* item asks for ten hosted jobs in a row, and this line works against it. I could not reproduce it: 9 of 9 local runs were green. This is a reading and a probability, not a run.

```ts
// terminal-basics.test.ts:451 and pane-tabs.test.ts:210, in place of `expect(await late.delivered()).toBe("held")`
await app.until(`window.__heldClose === "held"`, "the close event of the first opening held in the page");
```

```iadd
verdict: fixed 0b379938
answer: The finding holds: the page delivers the first close's event at a frame after `dialog.close()`, and `BuiltApp.until` can see the dialog closed before that frame, so the immediate `expect(await late.delivered()).toBe("held")` could read `"waiting"`. Both cases now wait for the hold with the round's line, an `app.until` until `window.__heldClose` reads `"held"`, under a comment that says why, at `apps/desktop/test/terminal-basics.test.ts:452` and `apps/desktop/test/pane-tabs.test.ts:211`; the read of `"open"` after the second Save stays an immediate `expect`, since the helper sets it in a microtask right after the request is sent, before any answer can close the dialog. No other place of the tree asserted the hold at once (`git grep -n 'toBe("held")\|__heldClose' -- apps/desktop/test` prints only the two new waits and the helper in `terminal-pane.ts`). Executed with `OWLERY_BACKGROUND=1` from `apps/desktop`: `node scripts/test-in-electron.mjs test/terminal-basics.test.ts test/pane-tabs.test.ts` passed 24 of 24 at `0b379938`; `agentic mutate src/renderer/app-settings.ts`, removing the line `if (dialog.open) return;`, with `--tests "node scripts/test-in-electron.mjs test/terminal-basics.test.ts -t 'issue #672'"`, was red, the Settings case failing at its second Save with `the window never showed the Settings dialog closed at the Save sent before the late close event; stage-models.json holds {"inspection":"haiku"}, the refusal line reads "" and Save is disabled`, and the file was restored from the held bytes; `pnpm run typecheck` exited 0. Read of the range at `0b379938`: `agentic range agentory/threads/1796252740-the-settings-case-keeps-the-dialog-open-after-a-save --from 45b5a6eb --out <scratch>/fix-1/range.txt` printed `agentic range: 45b5a6eb..0b379938`, `wrote: ... 313 lines`, `bound: 40 lines, printed hunks cut at it: 2` and the three frame files `absent`; read to its last line, it leaves standing `routing.md`'s coordinate `app-settings.ts:194-197`, a statement dated to the build's first run and the orchestrator's to fold, and the `gaps.md` rows that name review round 1 for the account dialog's guard and the orchestrator for the screenshot run, which this round's *Confirmations* answer and which the orchestrator closes, as this pass touched only the two test files.
```

## Confirmations

What holds, listeners: `apps/desktop/src/renderer/app-settings.ts:195`, `apps/desktop/src/renderer/tabs.ts:277` and `apps/desktop/src/renderer/tabs.ts:289` return first where the dialog is open, in the form #328 gave `form.ts:531`, `work-item-dialogs.ts:250` and `records.ts:165`. Read. The other work of each listener is right where the dialog stands closed: the state they forget (`thenOpen`, `asked`, `accountChange`, `paneNaming`) is set again at each opening (`app-settings.ts:145-150`, `tabs.ts:76`, `tabs.ts:113`), so a skipped late event forgets nothing the next opening needs. The focus call they skip would act on a modal-inert page while the dialog is open, and the close that ends that opening runs it. `closeOnceAnswered` reads `thenOpen` before `dialog.close()` (`app-settings.ts:168-170`), so the guard does not reach it.

What holds, the class: the `<dialog>` elements of `apps/desktop/src/renderer/index.html` number 21. Of them, the renderer registers a `close` listener on seven (`grep -rn '"close"' apps/desktop/src/renderer`, a sample of that spelling; no `onclose` stands there). Four of the seven held the guard before the diff, three take it now, and `closeDialog` (`tabs.ts:269`) is left without it on purpose. It holds no state of an opening, and `closePanes` sets `asking` at each opening, so I agree. The dialogs with no listener wait through `dialog.ts` (`opened`, `ask`, `answered`), whose `answered` already checks `of.dialog.open` and whose `forget` runs at each opening.

What holds, the account dialog: `gaps.md` hands its guard to this round, since no case reaches it. `tabs.ts:276-281` is the rename listener's shape with `accountChange` for `paneNaming`, and `accountChange` is set at each opening (`tabs.ts:76`) and read by `sendAccountChange` (`tabs.ts:88-93`). Read, not run. The rename case holds the same shape of guard, and I raise no finding for a missing case.

What holds, the cases can fail: with `if (dialog.open) return;` and `if (paneNameDialog.open) return;` each removed through `Edit`, `node scripts/test-in-electron.mjs test/terminal-basics.test.ts test/pane-tabs.test.ts -t "issue #672"` failed both cases at their second Save. The Settings case said `the window never showed the Settings dialog closed at the Save sent before the late close event; stage-models.json holds {"inspection":"haiku"}, the refusal line reads "" and Save is disabled`, and the rename case said `the window never showed the rename dialog closed at the name sent before the late close event`. Both are the lines the build named. I restored both files with `git checkout`, and the tree is clean. With the guards in place, 24 cases pass.

What holds, the helper holds only the event it means to: `terminal-pane.ts:381-401` waits for a frame first, so the previous case's Cancel is delivered before the hold, then holds only a `close` whose target is the named dialog and removes itself after one. The `send` it patches restores itself at the first request of the named type. The build's account of the first red run, where the hold took the earlier case's Cancel, matches that order. Left behind in the page after the case: nothing, once the event comes; if it never came, the capture listener stays for that file's one start of the app.

What matched: the screenshot run is not owed by this diff. `agentory/config.json` `Check inputs` selects `apps/desktop/src/renderer/` by path, and the diff there is three `if (<dialog>.open) return;` lines and comments, which change nothing a window draws. The work item commits no `screenshots/` shot. The broad gate and the hosted runs of the second *Done when* item stay with the orchestrator, as `gaps.md` names.

One more reading, outside the findings: the new Settings case leaves `inspection` on `haiku` in `stage-models.json`, and the cases after it in `terminal-basics.test.ts` do not read that stage.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the hosted runner's late event comes from lagging frames, and whether finding 1's read fails there | the hosted `app` jobs of the pull request | the orchestrator, from those jobs |
| The desktop suite and the broad gate | whole tree | the orchestrator, after the rounds end |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/terminal-basics.test.ts test/pane-tabs.test.ts`, once at the target | 2 files, 24 cases, all passed |
| the same command, 8 more times | all 8 exit 0; no `"waiting"` read, so finding 1 is not reproduced |
| the same command with `-t "issue #672"`, each of the two guards removed through `Edit` | both cases failed at their second Save with the messages above; files restored with `git checkout` |
