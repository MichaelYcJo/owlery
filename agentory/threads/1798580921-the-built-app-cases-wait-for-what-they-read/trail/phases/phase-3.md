# Phase 3: 1798580921-the-built-app-cases-wait-for-what-they-read

## What this phase found

**No failure of the five issues was a defect of the app.** Each case was run with what it reads held back on purpose and passed. Each case of the table was run against a break of the app's own code and failed. No limit grew, and no case waits by the clock or tries again.

**What a person would lose, by case, and the break that showed the case red:**

| Case | What a person loses where the app breaks it | The break |
|---|---|---|
| The reading place, in `heavy-decision-view.test.ts` and `kept-findings-view.test.ts` | The text they read jumps away as the view is drawn again or as they come back to it | `anchor` and `back` |
| The card of a link, in `pane-links.test.ts` | The link's buttons go as the pointer reaches them | `card` |
| The Files tab, in `files-view.test.ts` | An old text of a file, their line or their row of the tree | `files`, `tree`, `away`, `ignored` |
| The carry's line, in `late-reversal-carry.test.ts` | The word that their decision went to an issue, and which | `carry` |

**#2094 and #2137: the rows moved the scrolled distance, and the text stood still.** The facts "Workflow" and "Inspector module" come into the view once the daemon has read the branch, 67 px in all. Chromium then adds those 67 px to the distance the column scrolled. The two cases compared that distance. `apps/desktop/test/reading-place.ts` now keeps the two facts from the page and lets them in with the refresh, so every run has the late rows. With `overflow-anchor: none` on the column, both cases failed with `expected 67.09375 to be less than 1`.

**#2093: where the move takes the pointer decides the order.** A probe moved the pointer off the link 80 times and read the page's events:

| The move | What the page saw first |
|---|---|
| To a cell of the terminal, 25 times | The move, then the link's going, 25 times |
| To a cell the card already covered, 25 times | The link had gone before the move was sent, 25 times |
| To a cell the card came to cover as the move was sent, 30 times | The browser's word that the pointer left the terminal, then the link's going, then the move, 29 times. The move, then the link's going, once, on a page slowed six times |

The third row is the hosted runner's failure. The run `old-runnerorder` below brought its message back: `the link under the pointer went; at 37 ms a move of the pointer to 340, 316, which the harness sent; at 61 ms a move of the pointer to 914, 316`. The case of the card that stays takes the link's going before the move or not at all, since the card stands over the pointer before the case sets out. The two cases that name a move of another take both orders.

**#1219: the page's own `focus()` moved the keyboard with no word to the tree.** The tree's next drawing gave the keyboard back to the row the person had chosen. The case now goes there by the left arrow key. The tab reads again at each move of the work item's head, its changes or a pane's state, and the daemon tells those together or apart. So the cases read which folders and files were asked for since an act. Where nothing may be asked they still hold that nothing was. For a press they read what the press itself asked, in its order.

**The release run's three late readings.**

- The carry: the window writes its sentence in the dialog's `close` event, which the page runs after the dialog stands closed.
- The view `summary`: the wait for the second inspection took the first one, which reads `cleared` too. The old wait, with the first inspection read in time, drew `2 cleared, 1 inspection lapsed`. The daemon's states were then `2 cleared,28 cleared,21 lapsed`, as in the failure kept on 2026-12-28. The wait now asks for the commit of the second round.
- `held-answers.test.ts`: the helper that opens a view leaves it for the inbox first where it stands open. The frame's F24 read this from the code, and no run here showed a case that the old helper failed: with each answer of the daemon 700 ms late, and with each case leaving the view on another source and scrolled to its end, the file passed under the old helper and under the new one. So the change makes each case start from the view's start, and what failed in the release run is not named.

**A fourth late reading, found by the slowed run and repaired here.** `held-answers.test.ts` "opens the archive dialog after the click…" failed in the first run with `OWLERY_TEST_SLOW=1`. The case kept back the plan of the second archive too where it arrived before the press ended, and nothing handed it over. It is the class of *Scope* item 8 and in one of its files, so the build changed it: the case stops keeping plans back before it asks for the second one.

**What the changed cases hold that they did not.** Scenario 7 of the Files tab changes the line in sight's neighbour as well, so the case knows that the tab drew the new text before it reads the place. It also moves the keyboard off the open file's row. Scenario 8 has the branch's head move while the tab is away, and holds that nothing is asked.

**Choices from the `left to the build` row on names and files.** The reading place stands in `apps/desktop/test/reading-place.ts`, a file of its own, since two files use it. The two orders are `moveOffLink` in `apps/desktop/test/pointer-notes.ts`, beside the notes they read. A text is in its place under 1 px, S5's bound.

**Each *Done when*, and the run that meets it:**

| Issue | *Done when* | Met by |
|---|---|---|
| #2067 | A wait on a promise fails and names itself, and a case holds it | Phase 2, `page-truth.test.ts` and `built-app-failures.test.ts` |
| #2067 | The built-app files pass with it | The broad gate, `gaps.md` |
| #2093 | What brings the two orders is named from a run | The probe above |
| #2093 | The case holds the card that stays in either order, and fails where the app hides it | `runnerorder`, `order` and `movelate`, then `card` |
| #2094, #2137 | What moved the place is named from a run | The probe of the view: the rows, 67 px, with the text in its place to less than 1 px |
| #2094, #2137 | The case reads what a person sees, with no longer limit and no second try | `heavy-decision-view` and `kept-findings-view` at both speeds, then `anchor` and `back` |
| #1219 | What moved the keyboard is named, the case acts as a person does, and a second reading is not counted | The frame's F7 and `tree`, then `twice` |

**What the app does not do.** Where the rows come in while the person is away from the view, the place they come back to is 67 px off. The app keeps the scrolled distance and not the text. The probe read "Changes" at 5 px before and at 72 px after. No case covers it, and `heavy-decision-view.test.ts` has the rows in before it leaves the view.

**The runs with a state held back, where `SURVIVED` is the verdict asked for, and the old form of the case against the same delay, which had to fail.** Each is `agentic mutate <file> --replace <old> <new> --tests "node scripts/test-in-electron.mjs <files>" --out <scratch>/mut-<name>`, in a clone of the scratch folder at `046a24f0a`, `planlate` at `de6d510db`. The times it prints are the waits for the machine's turn.

| Name | What was held back | The new form | The old form |
|---|---|---|---|
| `runnerorder` | `test/pane-links.test.ts`: the card grows as the harness sets out | `SURVIVED` (3450.4s) | `old-runnerorder`: red (3521.0s) |
| `order` | `test/pointer-notes.ts`: the note of the link's coming and going, one task late | `SURVIVED` (769.6s) | not run |
| `movelate` | `test/pointer-notes.ts`: the note of a move off a link, one task late | `SURVIVED` (2329.9s) | not run |
| `twice` | `src/renderer/files-view.ts`: the tab reads again a second time, 30 ms on | `SURVIVED` (2558.5s) | `old-twice`: red (2511.1s) |
| `closelate` | `src/renderer/carry.ts`: the dialog's end, 1 s late | `SURVIVED` (3776.6s) | `old-closelate`: red (2530.5s) |
| `difflate` | `src/daemon/daemon-diffs.ts`: every answer of the Changes and the Files tab, 700 ms late | `SURVIVED` (2643.5s) | `old-difflate`: `SURVIVED` (2621.8s) |
| `cleared` | `test/screenshots-app.ts`: the second inspection's records, until the first is read | `SURVIVED` (2127.2s) | red (642.8s) |
| `planlate` | `test/held-answers.test.ts`: the end of the press, 1.5 s late | `SURVIVED` (866.4s) | red (336.8s) |

One more mutant of `order` noted every move late, the first one onto the link too, and was red. That order is one the terminal gives at every run, since it reads the move and then shows the link.

**The breaks of the app, each red:**

```
anchor:  src/renderer/index.html            #view-scroll gets overflow-anchor: none
back:    src/renderer/decisions-in-sight.ts  the saved place is not given back
card:    src/renderer/links.ts               the card does not stay under the pointer
tree:    src/renderer/file-tree.ts           the keyboard is not given back; it is given to the open file's row (2 mutants)
files:   src/renderer/files-view.ts          no reading again at a move of the head; the line in sight not kept; no reading at Refresh (3 mutants)
away:    src/renderer/work-item-view.ts      the tab lets nothing go; it reads while it is away (2 mutants)
ignored: src/renderer/view/files.ts          an ignored folder opens
carry:   src/renderer/carry.ts               the sentence is not written
```

The last lines, in that order: `red: the cases failed against the mutation (exit 1)`, the same, the same, `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4353.8s)`, `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4955.8s)`, `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2846.5s)`, and `red: the cases failed against the mutation (exit 1)` twice.

**The suites run**, in `apps/desktop` with `OWLERY_BACKGROUND=1`: `node scripts/test-in-electron.mjs` over `files-view`, `late-reversal-carry`, `held-answers`, `pane-links`, `pointer-notes`, `heavy-decision-view` and `kept-findings-view` at `de6d510db`, `Tests  69 passed (69)`, and again with `OWLERY_TEST_SLOW=1`, `Tests  69 passed (69)`. The commit after it, `48b32b44a`, takes the word `export` from a type. `load-rule`, `citations`, `file-sizes`, `layers` and `limits` at `046a24f0a`, `Tests  50 passed (50)`. `pnpm run screenshots` at `de6d510db`, `Tests  3 passed (3)`; the picture of the view `summary` leads with `1 cleared, 1 inspection lapsed`. `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs`, exit 0.

`<scratch>` is the phase's scratch folder outside the repository.

Cases that drive another program:

- `apps/desktop/test/heavy-decision-view.test.ts` "is brought into sight as the view opens, once": the scroll at line 417 stands on the view drawn, shown reached by the wait of `open` at line 412; the reading at line 418 stands on the page's frame after the scroll, shown reached by the wait of `readingNow`; the reads at lines 422 and 423 stand on the view drawn with the rows, shown reached by the waits at lines 420 and 421; those at lines 428 and 429 stand on the view open again, shown reached by the wait of `open` at line 427
- `apps/desktop/test/kept-findings-view.test.ts` "are counted, listed, copied and marked as the person needs them": each reading of the place stands on the page's frame, shown reached by the wait in `places`; that after the key at line 114 also on the list open, shown reached by the wait at line 115; that after the rows on the view drawn anew, shown reached by the waits at lines 121 and 122; that after the way back on the view open, shown reached by the wait at line 73
- `apps/desktop/test/reading-place.ts` `holdRows` and `letRowsIn`: the press of the refresh stands on its button free, shown reached by the wait of `pressRefresh`; the end of `letRowsIn` stands on the rows in the view, shown reached by its own wait at line 45
- `apps/desktop/test/files-view.test.ts` "asks nothing until its tab is in front": the reads of what was asked at lines 208, 228 and 255 stand on the tab, the top and the file drawn, shown reached by the waits at lines 205, 212 and 247; the press at line 227 is read once the page has handled it, shown reached by the wait in `askedByPress`
- `apps/desktop/test/files-view.test.ts` "walks the tree by keyboard": the key at line 272 stands on the keyboard on the link's row, shown reached by the wait of `BuiltApp#key` for its element's keyboard; the key at line 274 stands on the keyboard on the folder, shown reached by the wait at line 273
- `apps/desktop/test/files-view.test.ts` "reads its open folders and its file": the commit stands on the keyboard one row down, shown reached by the wait at line 300; the reads at lines 316 and 317 stand on the committed text drawn and the line in place, shown reached by the waits of `readAgain` at lines 305 and 306; the press at line 322 is read once the page has handled it, shown reached by the wait in `askedByPress`; the reads after it stand on the later file listed and the text drawn, shown reached by the waits at lines 323 and 324
- `apps/desktop/test/files-view.test.ts` "lets its tree, its file": the read at line 345 stands on the commit in the view, shown reached by the wait at line 344; the read at line 348 stands on the top listed, shown reached by the wait at line 347
- `apps/desktop/test/files-view.test.ts` "opens a changed file of the right column": the read at line 385 stands on the file drawn, shown reached by the wait at line 381
- `apps/desktop/test/late-reversal-carry.test.ts` "carries the decision while the dialog stands": the read of the row stands on the row as carried, shown reached by the wait at line 200, after the waits for the dialog closed at line 198 and for the status line at line 199
- `apps/desktop/test/held-answers.test.ts`, its helper `openView`: the press of the line stands on the inbox in front with the view gone, shown reached by the wait at line 55, and its end on the view in front, shown reached by the wait at line 58
- `apps/desktop/test/held-answers.test.ts` "opens the archive dialog after the click": the read of the dialog's head at line 545 stands on the dialog open, shown reached by the wait at line 544
- `apps/desktop/test/pane-links.test.ts` "fails at a card that stays once the pointer has left it": the pointer's way off at line 386 stands on the card over the cell, shown reached by the wait of `restOn` in `cardOverTheEmptyRow`; the message it reads is of a wait that runs out on purpose
- `apps/desktop/test/pane-links.test.ts` "names a move the harness did not send": the message at line 457 stands on no link under the pointer, shown reached by the wait at line 456
- `apps/desktop/test/pointer-notes.test.ts` "names a move of another to the place the harness's pointer rested at before": the message at line 49 stands on no link and no card under the pointer, shown reached by the wait at line 48
- `apps/desktop/test/screenshots-app.ts`, the scene: the look at line 641 stands on the second inspection read, shown reached by the wait at lines 627 to 634
