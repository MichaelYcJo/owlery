# Review round 4: 1797457414-dialog-taller-than-window

```iadd
target: 67279426f, fixes 73b32d1ee..d78b0fb10
```

This is a verifying round. It read the record of round 3 first, then issue #1377 with `gh issue view`, `routing.md`, and the diff of fix pass 3, `73b32d1ee..d78b0fb10`, with the code that diff calls. It opened the frame and the other records at `67279426f` only after that. The fix pass's commits are `21a941f89`, `7f2f0e458` and `d78b0fb10`. `2657e4772` and `67279426f` touch the work item's records alone.

What the round carried from round 3 and the fix pass, and did not establish again: the fix pass's `seen red` run and its nine mutation runs, and its probe of the adoptions dialog's press of "List", each read as a claim in the close of round 3's finding 1. The round re-ran round 3's probe of row 1, written again from that row (*Probes*, row 1). Round 3's finding 2 stands `deferred #1406`, and this round does not write it up again.

The orchestrator asked two sets of questions. The first set asks whether the close holds for five paths: a press's draw into another refusal of the dialog, a draw held over a pointer press, a write after a press that wrote nothing, a second Save on the same value, and new words outside a press. It holds for each, as `## Confirmations` says. The second set asks about three regressions: a form submitted while another dialog is open, a refusal that an awaited answer writes after the press, and a form with no `[role="alert"]`. The round found none of the three (*Probes*, rows 2 to 4).

The round's probe ran in the branch worktree as one file, `apps/desktop/test/test_tmp_round4.test.ts`, of the layer `app`. The file was removed after its run.

## Findings

None. The round opens no finding.

## Confirmations

```iadd
confirms: round-3#1
```
What holds: a press no longer counts as a span of time that a timer ends. It is the dispatch of one `submit` event. `refusalsInSight` of `apps/desktop/src/renderer/dialog.ts:92-126` keeps the words each refusal held. The listener of the document's capture phase (`:110-117`) sets the held words of the submitted form's last `[role="alert"]` to nothing. The listener of the bubble phase (`:119-125`) reads that refusal's pending writes with `takeRecords`, then sets its held words to what it holds. Each path the orchestrator named came out as follows:

- A press whose listener draws another refusal of the dialog in its words moves no scroll. The probe of row 1 left the release dialog at 165.5, where round 3 measured 36.
- A draw the window held over a pointer press moves no scroll. Any task that runs after the dispatch is outside the press, whatever scheduled it, so the order of the timers in `apps/desktop/src/renderer/press.ts:54-61` no longer decides this. The probe of row 1 left the dialog at 165.5.
- A write of the words held, after a press whose listener wrote nothing, moves no scroll. The bubble listener puts the held words back (row 2, `b1cSameAnswer` 0).
- A second Save on the same value scrolls to the form's own refusal. This holds through the watch's microtask after a person's click (row 2, `b4clickSame` 157.5). It also holds through `takeRecords` after a press a script sends (row 4, `ownPressAfter` 157.5).
- New words outside a press scroll to the refusal (row 2, `b1bNewAnswer` 157.5).

The close's `answer:` lists what the replaced timer handled, the paths into and out of the unit, and nine mutants, none of which survived. The round read each listed item against the code at `67279426f`, and each item stands where the answer puts it. The answer leaves two kept items with no case. The first is the engine's, unchanged by the fix diff: a refusal of a closed dialog has no box to scroll. The second is a form outside a dialog. A person cannot submit such a form while a modal dialog is open, since the page behind a modal dialog takes no input. Executed and read.

What matched: the three regressions the orchestrator named do not occur.

- A form of another dialog, open over the release dialog, can write the release dialog's refusals in their words while its press runs. This moved no scroll (row 3, `b2` 165.5). The same holds for a form outside every dialog (`b2b` 165.5).
- A press that clears its refusal, as `ask` of `apps/desktop/src/renderer/dialog.ts:48-55` does, followed by an answer in a later task that writes the words the refusal held before, brings the refusal into sight (row 2, `b1aAfterAnswer` 157.5). The answer's words differ from the nothing held at the press's end.
- A form with no `[role="alert"]` leaves `own` unset. A later write of the words a refusal holds moves no scroll, and the release form's own press still scrolls to its refusal (row 4). The page threw no error over the whole probe (`errors` empty).

Executed.

What matched: the fix diff ends the press with the dispatch at the document's bubble listener, and no listener of the page stops a `submit` before it gets there. `grep -rn 'stopPropagation\|stopImmediatePropagation\|requestSubmit\|addEventListener("submit"'` under `apps/desktop/src/renderer` found 24 `submit` listeners of forms beside the watch's own two on the document, and 8 calls of `stopPropagation`. Each of those 8 calls stops a `keydown`, a `click`, a `paste` or a `contextmenu`, and none stops a `submit`. No `[role="alert"]` is made in code inside a form: the one made in code, at `apps/desktop/src/renderer/question-screen.ts:133`, stands on the question screen, outside every dialog and form. So the form's last `[role="alert"]` is the refusal that `grep -n 'role="alert"' apps/desktop/src/renderer/index.html` shows last in each dialog's form. Executed and read.

What matched: the fix diff changes no dialog's foot, and it changes no file that the issue's first and third *Done when* items read. `git diff --stat 73b32d1ee..67279426f` names `dialog.ts`, the two test files and the work item's records alone. Executed.

What matched: the seams the fix diff touches are the watch's two `submit` listeners against each form's own listener, in the order of the event's phases, and the watch's microtask against `takeRecords`. The fix pass broke each of them in its mutation run, and the claim names the case that failed: the capture listener moved to the bubble phase, the reset taken out, the `takeRecords` read taken out, the restore at the end taken out, and the form's first refusal taken in place of its last. The round read these breaks as claims, and its probe ran both the microtask path and the `takeRecords` path at HEAD. Read and executed.

What matched: the new case of `apps/desktop/test/dialog-foot.test.ts:201-295` holds facts its group does not hold. Its press sent by `requestSubmit` reaches the `takeRecords` branch, which the Machine case's press by a person's click, at `apps/desktop/test/machine-dialog.test.ts:189`, does not reach. Its press that writes nothing holds the restore at the press's end. The fix pass's mutation claims report the `takeRecords` mutant and the restore mutant red in this case alone. The round opened `skills/code-review/when-a-case-acts.md` for the case, since it presses the built app. Each press goes through `app.click`, which waits for the button to stand enabled and still. Each read of the scroll follows two frames after the last write. The step for the held draw checks no sign that its draw ran before the read. Its draw is a zero-delay timer queued at the release, before the two frames of the next evaluation, and the round read that order and did not run the step on a slower machine. Read.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's connection, its screens, its keys, the table of the daemon's messages and the wiring of its parts. The fix diff does not touch it, and the one line the work item adds there is the call that wires `dialog.ts`'s watch at the page's start. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` printed "apps/desktop/src/renderer/renderer.ts: 899 lines, past the guide of 800, and 898 at the merge base with origin/release/v0.10.0." Executed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed one line, `gated apps/desktop/test/dialog-foot.test.ts:41`. The case stands gated: each file of the layer `app` runs the built app, which runs on macOS alone. Executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the broad gate at the target. The round ran its probe alone, and the fix pass hands over the suite as `unverified` for the broad run | `apps/desktop` | the orchestrator |
| A message of the daemon that arrives during a real mouse press. The round read that every task after the dispatch falls outside the press. Its probe and the new case schedule the held draw by hand | `apps/desktop/src/renderer/press.ts` | the orchestrator, at its runs on the real path |

## Probes

| Command | Result |
|---|---|
| In `<root>/apps/desktop`, with the session's variables stripped: `node scripts/test-in-electron.mjs test/test_tmp_round4.test.ts`. Its first part is round 3's row 1 written again. It opens `#release-dialog` with `showModal` in a window 1230 by 480 points and writes `#release-notice` as `say` of `release-dialog.ts` does. It scrolls the dialog to its end and writes the same words outside a press. Then it presses with `requestSubmit` under a listener that writes the notice again, scrolls to the end again, and presses with the same write scheduled by `setTimeout` before the press | exit 0, 1 case ran. At the end `endA` 165.5. After the write outside a press, 165.5. After the press that draws, `r3press` 165.5. After the press with the scheduled write, `r3held` 165.5 |
| The same file, its presses by `app.click` on "Open the release" from `scrollTop` 0. First, a listener writes `#release-error` again in the words it holds. Second, a listener clears the refusal and writes the words it held before 60 ms later. Third, a listener writes new words 60 ms later. Fourth, the same listener writes words the refusal already holds. Fifth, an async listener writes the words held after one `await` | `b4clickSame` 157.5; `b1aAfterPress` 0, then `b1aAfterAnswer` 157.5; `b1bNewAnswer` 157.5; `b1cSameAnswer` 0; `b1dMicroSame` 157.5 |
| The same file. It scrolls the release dialog to its end (`b2end` 165.5). Then it opens a second dialog made in the page over it, with a form holding one `[role="alert"]`, and submits that form with `requestSubmit` under a listener that writes `#release-notice` and `#release-error` again in their words. Last, it does the same with a form outside every dialog | `b2` 165.5; `b2b` 165.5 |
| The same file. A form with no `[role="alert"]` is submitted with `requestSubmit` under a listener that writes `#release-error` in its words. Then the same words are written outside a press. Then the dialog is scrolled to 0, and the release form is submitted with `requestSubmit` under a listener that writes the same words | `afterNoAlertPress` 165.5, `afterOutside` 165.5, `ownPressAfter` 157.5. The page's `error` events over the whole file: none |
