# Phase 2: 1798062720-the-changes-tab-keeps-the-persons-place

## What this phase found

Departures from the frame, folded into it on 2026-12-24:

- **A line is found by the rows around it before its number.** Two lines put in above give the number of one equal line to the next, so the nearest number alone chose the wrong one. `apps/desktop/src/renderer/view/found-row.ts` compares up to fifty rows on each side, past the heads of hunks, and takes the number where they tell nothing apart: the old side's for a line that stands there, since an edit in the worktree moves the new side's alone.
- **A line that is gone leaves the place among the lines around it**, as far under the nearest line found before it as it stood and not past the nearest found after it. In a file whose every line changed the place keeps its row.
- **The keyboard's keeper is a module of its own**, `apps/desktop/src/renderer/drawn-keyboard.ts`, with one count of the person's acts for the window in place of listeners in each drawing. The editor's update notes that it took the control away. A keyboard that leaves for the page with no such note left by the person's act.
- **The two leftovers of phase 1 are taken** (A19), since the keeper holds a hunk's staging control as it holds a line's. The hunk's place is now counted among the file's hunks. Before, it was counted among the controls the editor had drawn, which in a long file are the ones near the screen.

A9 in a file the editor measures only later: a scroll to the line brings lines near the screen that the editor had guessed, and an open comment among them has a height the editor did not know. So `keepPlace` reads the line's height again after its scroll, up to five times. `HunksDrawing.measure()` now asks for a measure itself, since the editor plans none in the turn that scrolled the page.

What still goes, by the frame or as before:

- A press on the scroll bar counts as a press of the pointer where the browser reports it as one, by A17's words, which was read and not run. The keyboard is not given back where that press came after the control left the page.
- A hunk's control that is drawn again while its act is still on its way is a new button without the mark, as before this work, so a press then sends the act again. The daemon refuses a hunk the file no longer holds.

The reds, `<T>` being `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/changes-place.test.ts </dev/null'`. The three cases of the phase that stood then failed at `['300', '}']` in place of `['302', '}']`, and twice at `BODY` in place of the control. `<scratch>` stands for the build's scratch directory.

```
agentic red --from 11d6c87a7 --timeout 1500 --tests "<T>" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as 11d6c87a7 holds them, exit 0 at HEAD 56567ac35; 0 of 1 paths did not stand at 11d6c87a7, and 2 files of HEAD's were taken out; 66.1s)
```

The mutants, at `56567ac35` but the last two blocks, which ran at `e6734aea1`. `<U>` runs `test/view-found-row.test.ts` in the same form and `<L>` `test/line-comments-view.test.ts`. An earlier run at `1ce8aea6d` had survivors that became cases of `test/view-found-row.test.ts`, a second scroll away in the case of A16, and one branch of the keeper taken out.

```
agentic mutate apps/desktop/src/renderer/view/found-row.ts --out <scratch>/m1 --tests "<U>" (11 --replace pairs, at 1ce8aea6d)
agentic mutate: 11 mutants, 9 red, 2 SURVIVED, 0 with no verdict (12.0s)
```

```
agentic mutate apps/desktop/src/renderer/view/found-row.ts --out <scratch>/n2 --tests "<U>" (3 --replace pairs, the two survivors among them)
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.3s)
```

```
agentic mutate apps/desktop/src/renderer/drawn-keyboard.ts --out <scratch>/n3 --tests "<T>" (5 --replace pairs)
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (191.7s)
```

```
agentic mutate apps/desktop/src/renderer/drawn-keyboard.ts --out <scratch>/n4 --tests "<L>" (1 --replace pair: a press on the page ends nothing)
red: the cases failed against the mutation (exit 1) (86.7s)
```

```
agentic mutate apps/desktop/src/renderer/diff-view.ts --out <scratch>/n7 --tests "<T>" (1 --replace pair: a drawing let go keeps nothing owed)
red: the cases failed against the mutation (exit 1) (213.5s)
```

```
agentic mutate apps/desktop/src/renderer/changes-place.ts --out <scratch>/n5 --tests "<T>" (3 --replace pairs)
agentic mutate: 3 mutants, 1 red, 2 SURVIVED, 0 with no verdict (183.0s)
```

```
agentic mutate apps/desktop/src/renderer/diff-editor.ts --out <scratch>/n6 --tests "<T>" (6 --replace pairs)
agentic mutate: 6 mutants, 2 red, 4 SURVIVED, 0 with no verdict (799.4s)
```

One of the last block's survivors was a call that did nothing, and it is gone from the code. For the others the case "measures again what a scroll to the line being read brought near the screen" was added, and they ran again. `<A>` is `<T>` with `-t A9` after the file. One scroll alone leaves the line off its height there, and two are enough, so the bound of two survives. The other three rounds are room for a height that changes again after the second. The survivor that let a line be read above the drawing's own top went red in a run at `2abf6013d`.

```
agentic mutate apps/desktop/src/renderer/changes-place.ts --timeout 1500 --out <scratch>/q1 --tests "<A>" --replace 'const SCROLLS = 5;' 'const SCROLLS = 1;' --replace 'const SCROLLS = 5;' 'const SCROLLS = 2;'
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (24.7s)
```

```
agentic mutate apps/desktop/src/renderer/diff-editor.ts --timeout 1500 --out <scratch>/q2 --tests "<A>" (2 --replace pairs: no measure before the height is read, and none asked for)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.7s)
```

One survivor of `changes-place.ts` stands: `keepPlace` with no question whether the file drawn again is the one at the top of the view. For a file wholly above it, the line found is that file's last, and holding it holds the file under it too, unless something under the last line changed its height. The question stays, since the file at the top is the one the person reads.
