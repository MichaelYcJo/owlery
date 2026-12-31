# Review round 5: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 8fecae302a06a0c6a5dc11951157b31c060d8e31, fixes baedc6227..8fecae302
```

The round answers round 4 and reads the one other change of the range, the second press of a double press on the card. The close holds, the change holds, and nothing is open. Phases 1 and 2 are ready for the merge of the base, the broad run and the inspection.

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: `apps/desktop/src/renderer/path-strip.ts:288` gives a kept path an empty key where the lists name no head, so it stands at once and is asked for again. The answer brings its own key back, so one return sends one read. With the line taken out the case "draws the path of an archived work item" fails, since no read is sent.

What matched: the second press of a double press that began on the card acts on nothing (`apps/desktop/src/renderer/path-strip.ts:91`). The presses below were made in the built app, over the button "Reverse" under the card:

| Presses | What came of it |
|---|---|
| Two in one run on the card | the card goes, nothing opens |
| A third in the same run | nothing opens |
| One of its own after that | the dialog opens |
| One on the card, then a quick one on another control | both act, since the second begins a run of its own |
| The card put away with Tab, then a double press on the button | the dialog opens at the first |
| One on the card, then Enter on the button | the dialog opens |
| One on the card, then a click a program makes, with a count of 0 or 1 | the dialog opens |
| One on the card, a list that draws the view anew before the second | the second acts on nothing, the next one opens the dialog |

A screen reader's own press was not made. It reaches the page as a click no pointer made, and such clicks act.

What matched: both editions of `docs/design.md` say the new sentence alike.

One limit, which is no finding: `onCard` stays as the last press left it, also where the window goes behind another one. Where that press was on the card, and the person comes back with a double press whose first press the system takes to bring the window in front, the page sees the second press alone, with a count of 2, and lets it act on nothing. The probe gave the page those events by hand; that the system sends them so was not run. It costs one press, and the next one acts. `window.addEventListener("blur", () => (onCard = false));` beside the two listeners would end it.

The lines of `case-candidates.mjs --new ce19a4626` are the eight of round 3, each judged there, and stand for the same reasons. One subject: the four files `file-sizes-notice.mjs --grew ce19a4626` names are those of round 3, with the same counts.

Cases that drive another program:

- `apps/desktop/test/path-strip.test.ts` "shows no word that the whole line of a step lies over": the presses at lines 288 to 295 stand on the card and then on the button in sight, shown reached by the card's `hidden` read two frames after each press
- `apps/desktop/test/path-strip.test.ts` "draws the path of an archived work item": the read of the kept steps stands on the refusal kept back, shown reached by `answerKept("readPath")`, line 461; the sentence after it on the refusal handed over, shown reached by its own `until`

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/path-strip.test.ts` at the target | 15 passed |
| `node scripts/test-in-electron.mjs test/test_tmp_press.test.ts`, the presses above | as said above |
| `node scripts/test-in-electron.mjs test/path-strip.test.ts -t "shows no word\|archived work item"`, with the empty key taken out | red |
| the same with the second press let through | red |
| the same with every press of a run setting where it began | red |
| the same with each press after one on the card swallowed, a single one too | red |
| the same with every double press swallowed, wherever it began | red |
| `node apps/desktop/scripts/case-candidates.mjs --new ce19a4626` | exit 0, eight lines, judged above |
| `node scripts/file-sizes-notice.mjs --grew ce19a4626` | exit 0, four files, judged above |
| `node scripts/file-sizes.mjs`, `node scripts/documents-check.mjs` | exit 0 |
