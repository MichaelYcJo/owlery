# Review round 3: 1798039754-a-redrawn-list-keeps-the-keyboard

```aicd
target: b9d2749e5, fixes 797e76d29..b9d2749e5
```

## Findings

None. No chain of findings grows in this round, so no finding is the third of its chain.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `apps/desktop/src/renderer/release-dialog.ts:499` draws the dialog again once it took the refusal of a press, so the row's button is on at once. The case in `apps/desktop/test/release-dialog.test.ts:169` reads the button with no draw between, and it was red with the new draw taken out.

The draw loses nothing the person sees or typed. A probe put the keyboard in the version field with two letters selected and a text in the order field, sent the refused press, and read the dialog after it. The version, the selection, the keyboard and the order stood as before, the refusal's sentence stood whole and in sight, and "Open the release" and the row's button were both on. In the code, `showRelease` writes no text to `release-error`, sets neither text field, and switches "Open the release" on only where the dialog waits on no request, which `answered` had done already. The refusal is scrolled into sight by a watch of its words that runs after the draw.

```aicd
confirms: round-2#2
```
What holds: each sentence of `pr.md` was read against the code again. It names the summary's main button, "Close" and the usage panel as the exceptions, speaks of the answers the dialog waits for, and gives the ten seconds.

```aicd
confirms: round-2#3
```
What holds: both editions of `docs/architecture.md` give the list's keys as the reason, which is true of the inbox, the history and the archived screen. No other text of the documents, the frame or the code states the old reason, and each `to:` line of the frame's *Rule changes* stands word for word in its document.

What matched: whether the fixes and the merge do what the issues ask. The merge has no resolution of its own. What it brought (#1892) is the daemon's reading of a merged pull request before a stage. It changes no file of the window, and no sentence of this work contradicts it.

What matched: whether what worked before still works, by the probe above.

What matched: whether the tests protect the fix, by the break above.

The two nits of round 2 are corrected, in `changelog.md` and in H3 of the frame.

One subject: `apps/desktop/test/work-item-form.test.ts` did not change since round 2 and still holds the cases of the form "New work item" and of the setup it starts, in 817 lines.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the one line on `freshFile`, which stands for the reason round 1 gave.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the finished work | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/gaps.md:7` | the broad run |

## Probes

Both runs were in a clone of the target, in `apps/desktop`, with `OWLERY_BACKGROUND=1`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/release-dialog.test.ts`, with the draw after a refused press taken out | failed |
| the same file unbroken, with the probe of what stands before and after the refusal added | passed; each value as *Confirmations* gives it |
| `node scripts/documents-check.mjs` | exit 0 |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root .` | exit 0 |
