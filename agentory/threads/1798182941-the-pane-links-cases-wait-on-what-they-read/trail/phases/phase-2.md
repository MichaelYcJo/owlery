# Phase 2: 1798182941-the-pane-links-cases-wait-on-what-they-read

## What this phase found

**One reading of H1, for the round.** H1 counts the time from the last time the harness took the pointer off every link. A case's click on a link ends with the pointer taken off that link, and the case reads the opener after that. Notes begun anew there would leave out all that came before the click. So the notes go on over the pointer's leaving after a click (`apps/desktop/test/terminal-pane.ts#pointAway`, `notesGoOn`), and the clause of a missed address counts from the time the harness took the pointer off the links before the click. A case holds it.

**Where the clause stands beside today's words.** The harness's waits and the file's assertions of a card, a link and the opener's list end with it. The two bare `opened` reads that a case takes as its starting list assert nothing, so they carry none.

**Choices taken from the row left to the build** (`frame/plan.md` *Alternatives considered*, how the page's events are noted):

- The page is given its notes as the harness takes the pointer off the links, and not at the app's start, so the start is as it was and a page loaded again gets them the same way. A miss before that says that the page holds no notes.
- A move is the harness's where it stands at a point the harness sent a mouse event to since then, or at the last point before. `apps/desktop/test/built-app.ts` keeps those points where every event of the harness passes. A move a case makes with the page's own code reads as such.
- An event that comes again and again with no other between is one entry, with its count and its last time.
- The page's visibility is held by an event the case dispatches in the page, since no case hides the window. Output, a replay, the sizes, the moves and the pointer's leaving are held by real ones.

**What a resize does, seen in N1's case:** the link under the resting pointer goes with the window's change of size, noted just before the two sizes, and it had not come back when the wait ran out 0.3 s later. This is one of the ways a card can be missed, and no run shows that #1681 met it.

**Mutation claims.** The notes, each kind of them taken out, with the words that tell moves apart, the count, and the wrapper's clause. The thirteenth mutant changed nothing in what the code does, so it could not be seen; the second command breaks that line, where the page holds no notes, for the case of N4. The cases were seen red so:

```
agentic mutate apps/desktop/test/pointer-notes.ts <15 pairs> --tests 'node scripts/test-in-electron.mjs test/pane-links.test.ts -t "scenario N|names a|names what|stays once" --bail 1' --cwd apps/desktop
agentic mutate: 15 mutants, 14 red, 1 SURVIVED, 0 with no verdict (185.6s)
```

```
agentic mutate apps/desktop/test/pointer-notes.ts --replace 'if (notes === null) return "; the page' 'if (notes === null) return ""; void "; the page' --tests 'node scripts/test-in-electron.mjs test/pane-links.test.ts -t "scenario N4" --bail 1' --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (197.6s)
```

The seams: the four calls of the notes in `apps/desktop/test/terminal-pane.ts` (`pointAway` and `comeOnto`), and the points kept in `apps/desktop/test/built-app.ts`:

```
agentic mutate apps/desktop/test/terminal-pane.ts <4 pairs> --tests <the first command's> --cwd apps/desktop
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (39.8s)
```

```
agentic mutate apps/desktop/test/built-app.ts --replace 'if (method === "Input.dispatchMouseEvent") this.pointerSent.push(' 'void (' --tests <the first command's> --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (18.1s)
```

**The account of the search.** The fact this work changed is where the harness takes the pointer to leave a link:

```
git grep -nE "EMPTY_ROW|pointAway|row with no link|the rows under its link" -- apps docs scripts
```

- `apps/desktop/test/terminal-pane.ts`, the row's own comment and those of `comeOnto`, `linkAt` and `openMenu`: the row still holds no link, and the pointer still comes from such a row.
- `apps/desktop/test/pane-links.test.ts`, the comment of `restOn`: the same.
