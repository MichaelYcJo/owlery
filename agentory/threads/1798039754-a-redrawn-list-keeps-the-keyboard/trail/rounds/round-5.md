# Review round 5: 1798039754-a-redrawn-list-keeps-the-keyboard

```aicd
target: e8b4c78ce, fixes 0d8a61007..e8b4c78ce
```

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: `changelog.md:7` gives the condition that the person was in the file's text, in the round's words.

```aicd
confirms: round-4#2
```
What holds: the opening of `apps/desktop/test/keyboard-place.test.ts` is the round's text, and each of the four sentences now names the cases it is true of.

```aicd
confirms: round-4#3
```
What holds: the openings of `keyboard.ts`, `release-dialog.ts` and `settle.ts` in `apps/desktop/src/renderer/` hold the round's sentences. `keyboard.ts` was wrapped again, and no other word of its opening changed.

What matched: whether the range changes anything but text. Its diff outside the records is comments alone, so it touches no seam and owes no break.

One subject: `apps/desktop/test/work-item-form.test.ts` did not change since round 2 and still holds the cases of the form "New work item" and of the setup it starts, in 817 lines.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the one line on `freshFile`, which stands for the reason round 1 gave.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root .` | exit 0 |
