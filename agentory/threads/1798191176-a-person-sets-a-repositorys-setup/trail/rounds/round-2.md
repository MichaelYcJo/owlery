# Review round 2: 1798191176-a-person-sets-a-repositorys-setup

```aicd
target: 8811a4777, fixes b5c351608..bc9048ad0
```

This round answers the two findings round 1 closed and reviews the fix diff, the commits `ba47d238f`, `6cb5bad1d`, `425ecbe53` and `bc9048ad0`. It carries from round 1 where the units stand and what each is for, and no verdict. In the commands below, `<root>` is the repository's top, and `<scratch>` is the round's scratch folder, which holds a clone of the branch at the target with the installed dependencies copied in. Every break and the probe ran in that clone.

## Findings

No finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the label of the box now says how long the command is, in the form and in the settings, from `apps/desktop/src/renderer/view/setup-approval.ts:93`. The probe of round 1 ran again at the target: over the same `.worktreesetup` of 82 lines, the form's label reads "Run this repository's setup command, of 82 lines" at 367, in view, while the command's last line stands at 1619, below the 884 the dialog shows. So a person who ticks the box has read that more follows.

The round read the class the caller named:

- A label that says nothing stands only over a command of one line of 100 characters or fewer. The probe P3 drew such a line of wide characters: it took three rows, from 400 to 445, inside the dialog. Tabs and plain spaces at a row's end add no row under `white-space: pre-wrap`, and every other character that draws as nothing or breaks a line is a sign of eight characters, which the count holds. So no command reaches past the window under a label with no length.
- The counts are of the text as it is drawn. They are taken of `shownText(command)`, so the blank ends are not counted, each hidden character counts as its sign, and a Windows line end counts as one line break with the sign of U+000D before it. A text whose lines end with U+000D alone is one line of signs, and its characters are counted once it passes 100.
- The approval still carries the text as it is. `commandRow` gives the label beside `command`, which stays the whole text, and `approvesField`, `approvalField` and the creation's `setupCommand` are unchanged. The form's command now comes through `repository-setup.ts#repositoryCommand`, which gives the same text as the plan's `setupCommand` wherever the form asks, since the daemon reads both from one read of the file where no command of the person's stands (`apps/desktop/src/daemon/daemon-creation.ts:382`).

The fix replaced no mechanism and answers no race, and the close hands on no surviving mutant. Both editions of `docs/design.md` state the label in the row "A setup's text", and `changelog.md` says it.

```aicd
confirms: round-1#2
```
What holds: the two cases stand at `apps/desktop/test/menu-dialogs.test.ts:261` and `apps/desktop/test/menu-dialogs.test.ts:272`. The command on the finding's `evidence:` line ran again at the target, and both breaks were red: the break of `keepReadyField` failed "sets a setup of the person's own and turns keeping on in one Save, and both off in another", and the break of `readyRow` failed "lets the box that keeps a worktree ready take a tick while a setup of the person's own is typed, in a repository that names none".

What matched: whether anything reads the gate's line as the command to run or to copy. `view/facts.ts#gateLine` now gives `shownText(run.command)`, and the round listed the readers of `GateLine` with `git grep`: `apps/desktop/src/renderer/column.ts:73` draws the field as text and nothing else reads it. "Stop" and "Show output" send the work item's id alone, and no control copies the command. The break of that line was red in `test/view-facts.test.ts`.

What matched: the seams the fix diff touches. The drawing of the two labels and the form's reading through `commandRow` are held by the breaks the close of finding 1 claims, which name the seams themselves and ran `test/view-setup-approval.test.ts` and `test/setup-approval-window.test.ts`. The round ran the one break no claim holds, the gate line's.

What matched: the documents. The probe `test_tmp_rule_changes.py` of round 1 read the items of `frame/design.md` `## Rule changes` again, the six the fix pass added among them: each `to:` text stands in its file.

One subject: `apps/desktop/test/menu-dialogs.test.ts` holds the cases of the menus and their dialogs in the built app, and the fix added two cases of the settings dialog's row that keeps a worktree ready, beside that row's other cases.

The line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` that the fix diff adds, judged: `unasserted`, `test/menu-dialogs.test.ts:272`. The case stands. Its assertions are its waits, which fail the case where the window or git's list does not come to the state, and the first break above failed on one. The line of `test/setup-approval-window.test.ts:195` is gone, since the case now holds a comparison of its own.

## Nits

| What differs | Location |
|---|---|
| Item 6 lists the places that show a text with its signs and names no gate's line, and neither it nor row S11 names the length a box's label says. The fix pass built both and wrote them into `## Rule changes` | `frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck, which `gaps.md` gives to the broad run | `gaps.md` *Not verified* | the orchestrator, in its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` from `apps/desktop`, case P1 | Over the `.worktreesetup` of round 1's probe: dialog shown from 16 to 884 of 2046, the label "Run this repository's setup command, of 82 lines" from 367 to 383, the command from 389 to 1633, its last line at 1619 |
| The same run, case P3 | Over one line of 96 wide characters and "; rm", 100 characters: the label "Run this repository's setup command" with no length, the command from 400 to 445, its last characters at 431, the dialog shown from 26 to 874 with nothing to scroll |
| `agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --cwd apps/desktop --replace 'keepReadyField(repository, settingsReady.checked, settingsPlan, ownNow())' 'keepReadyField(repository, settingsReady.checked, settingsPlan)' --replace 'readyRow(repository, settingsPlan, Date.now(), ownNow())' 'readyRow(repository, settingsPlan, Date.now())' --tests 'node scripts/test-in-electron.mjs --bail 1 test/menu-dialogs.test.ts test/dialog-keeps-place.test.ts test/view-repository-setup.test.ts test/view-ready-worktree.test.ts' --timeout 500 --out <scratch>/b7` | Two red, each on the case the confirmation of finding 2 names |
| `agentic mutate apps/desktop/src/renderer/view/facts.ts --cwd apps/desktop --replace 'command: shownText(run.command),' 'command: run.command,' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-facts.test.ts' --out <scratch>/b8` | Red: "is the line of the chain's newest gate, wherever it stands among the stages" |
| `python3 <scratch>/test_tmp_rule_changes.py <root>`, the script of round 1 | 50 items read. Each `to:` text stands in its file. Three `from:` texts stand too, each as a part of its own `to:` text |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` from `<root>` | The five files of round 1, and `apps/desktop/test/menu-dialogs.test.ts`, 871 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` from `<root>` | The lines of round 1 without the one of `test/setup-approval-window.test.ts:195`, and the line of `test/menu-dialogs.test.ts:272` |
