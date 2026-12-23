# Inspection: 1798039754-a-redrawn-list-keeps-the-keyboard

Each command ran in `apps/desktop` of a clone of the audited commit, with `OWLERY_BACKGROUND=1`. `T` stands for `node scripts/test-in-electron.mjs`. Each break was taken back before the next.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| K12 is red where every element that holds the one aimed at counts as landed | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/trail/phases/phase-1.md:21` | `T test/built-app-presses.test.ts -t "K1[23]"`, with `aimed(on) \|\| on.contains(element)` | holds: K12 failed, since the page heard the press on the ground around the field |
| K12 and K13 are red where no holder counts | `trail/phases/phase-1.md:21` | the same, with `aimed(on)` alone | holds: both failed, and the element that takes no pointer was never reached |
| The cases of the keyboard are red where a draw gives nothing back | `trail/phases/phase-2.md:22`, `trail/phases/phase-3.md:23` | `T test/keyboard-place.test.ts`, with `apps/desktop/src/renderer/keyboard.ts#keepKeyboard` returning after the draw | holds: 13 of 14 failed, some of them only because a case before them stopped halfway. The one that passed is K4's, as the record says |
| The line selected in place of one that is gone takes the keyboard | `trail/phases/phase-2.md:48` | the same file, with `null` for that line in `apps/desktop/src/renderer/list.ts` | holds: that case alone failed, with the keyboard on the page |
| The summary's main control takes the keyboard | `trail/phases/phase-2.md:58` | the same file, with no `gone` in `apps/desktop/src/renderer/summary.ts` | holds: that case alone failed |
| The new text has the cursor, and the account's new name stays | `trail/phases/phase-3.md:38`, `trail/phases/phase-4.md:43` | the same file, with `focusLine` taken out of `apps/desktop/src/renderer/files-view.ts` and `row.name` for the typed text in `apps/desktop/src/renderer/accounts.ts` | holds: K8 read no cursor for line 4, and K10 read "Work" for "Workshop" |
| A click in "Open a release" is lost where the answer is taken at once | `trail/phases/phase-4.md:55` | `T test/draft-releases-view.test.ts`, with `takeAnswer(message)` outside the hold | holds: no click reached "Open the draft" |
| "Earlier" keeps the keyboard on the same issue | `trail/phases/phase-4.md:55` | the same file, with the place in the list for the issue's number in the address | holds: that case alone failed |
| A refused press draws the row again | `trail/rounds/round-2.md`, finding 1 | `T test/release-dialog.test.ts`, with no `showRelease()` after `answered` | holds: the row's button read disabled |
| The answer to "Hand over" waits for the release | `trail/rounds/round-1.md`, finding 6 | the same file, with the hold of `takeHandOverDone` taken out | holds: the row was drawn while the button was down |
| "Stop" of the next check's run is another control | `trail/rounds/round-1.md`, finding 7 | `T test/gate-line-view.test.ts`, with the run's start taken out of the address | holds: the case failed at the keyboard on the page |
| The five files pass unbroken | the breaks above | `T` with each file | holds: each passed |
| `changelog.md` says when Enter opens the selected line, and no longer that it does whenever no button has the keyboard | `changelog.md:6` | `T test/keyboard-place.test.ts`, with a case added that presses Enter with the keyboard in the empty search field of the inbox | holds: Enter opened nothing there, and the sentence now speaks of a button that is gone, where nothing on the screen has the keyboard |
| The three sentences of the first inspection, and those of round 4, hold | `trail/rounds/round-5.md` | `git diff 3033e8098 HEAD`, each changed sentence read against the code and the cases | holds: outside the records the diff changes comments alone, and each changed sentence of `changelog.md` and of the four openings is true of HEAD |
| What *Removes* names is gone | `frame/design.md` `## Removes` | `git grep -n "usage-key\|usageKey\|data-word\|dataset.word\|factHeld" -- apps docs`, and a read of each named function | holds: no match, and each function uses `keepKeyboard` |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1855: what moved the keyboard, or kept it from reaching the field, is named from the code or a probe | `frame/grounding.md` F1, F8 and F9, `docs/architecture.md`, `docs/testing.md` | holds: a draw took it from the rows, and a press beside the title was counted as landed |
| #1855: where the window drops it, the window is repaired, with a case that fails without the repair | `apps/desktop/src/renderer/keyboard.ts` and the draws that call it, `apps/desktop/test/keyboard-place.test.ts` | holds, by the breaks above |
| #1855: where the setup presses too early, the setup waits for what the press needs | `apps/desktop/test/built-app-presses.ts#notePress` | holds: a press that landed on the form around its field is sent again |
| #1855's comments: the changed files' "Open file", "Open in editor", and the text of an open file | `apps/desktop/src/renderer/shared.ts#detail`, `apps/desktop/src/renderer/files-view.ts` | holds |
| #1538: what each wait saw, and where the keyboard stood at the Enter key, is named | `frame/grounding.md` F1, F10 and F11 | holds: the page had the keyboard. The hosted run's press is named as the one way a probe showed, and the record says that its log does not settle it |
| #1538: the case sets the keyboard's place before the key and waits for what the daemon answers, so that it passes under load | `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/renderer/release-dialog.ts#takeRelease`, `apps/desktop/test/draft-releases-view.test.ts` | holds: the row keeps the keyboard over a draw, and an answer takes no press from its button. The file passed in the gate and in the clone. No run repeated it under a hosted runner's load |

## Notes

No note.

```aicd
target: 3033e8098e1558f72069cd4c89b9d9a04e513f2a against e3f1529eca830dca60802f87f2efa1a80c350fe6
Verdict: withheld reason: three sentences do not hold. (1) `changelog.md:6`, "as it does whenever no button has the keyboard": with the keyboard in the search field no button has it, and Enter opens nothing (`apps/desktop/src/renderer/view/lists.ts#inboxKey`, executed); it holds as "In the inbox and the history, Enter then opens the selected line, since nothing on the screen has the keyboard." (2) `changelog.md:3`, "and the one you had moved to with the keyboard lost it", and its next sentence: the base already gave the keyboard back in the summary, the usage panel, the settle's dialog and parts of the view, as *Removes* in `frame/design.md` lists, and F10 acted on the selected line of the archived work items too; it holds as "A redraw puts new lines and buttons in place of the old ones, and in most places the new one did not get the keyboard back. Your next Enter or F10 then did nothing, or acted on the line the list had selected and not on what you had chosen." (3) `apps/desktop/test/keyboard-place.test.ts:3`, "Each case puts the keyboard on a control, has the daemon send its lists again through the sidebar's refresh, and reads that the control was drawn anew and has the keyboard": the case of an account's new name draws by a second client and that of an open file by a commit, and K4's case reads that no control has it; it holds as "A case puts the keyboard on a control, has the window draw the control's place again, as by the sidebar's refresh, a commit or a second client of the daemon, and reads where the keyboard is then."
```

```aicd
target: 0ddd2a7fd513d5fbd4104a94cca96408ff640c3d against e3f1529eca830dca60802f87f2efa1a80c350fe6
Verdict: cleared
```
