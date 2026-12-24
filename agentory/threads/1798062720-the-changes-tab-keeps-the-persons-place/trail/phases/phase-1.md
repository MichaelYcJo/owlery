# Phase 1: 1798062720-the-changes-tab-keeps-the-persons-place

## What this phase found

Departures from the frame, each for the fold and the round:

- **The browser does not hold the lines in sight while a file above them is first drawn.** `frame/plan.md` *Alternatives considered* (#1000) and *Scope* item 2 rest on it. The bar covers the top of the tab, so the browser held a line behind the bar and not the file under it. A probe drew two files of 60 lines above a pressed one: the editor guessed 980 px for a file at the draw and measured 1042.5 px a frame later, and the pressed file moved 62 px down. So a file's draw goes through H1 too, and `HunksDrawing` of `apps/desktop/src/renderer/diff-editor.ts` gained `measure()`, which has the editor measure at the draw. #1000 still gets no exact height.
- **`apps/desktop/src/renderer/changes-place.ts` exports two functions, not one.** `keepPlace` is H1. `standAt` puts a pressed file at the top of the view, where `scrollIntoView` had put its head behind the bar. A14 asks that the list stand at that file, and H1 names the edge under the bar as the top.
- **A control's mark goes once the file was read again after the act's answer, and not at the answer** (*Scope* item 3, A12). With the list kept, the pressed control still stands between the answer and that read, so the second press of a double click would have sent the act again. A refused act's control follows the same rule. The row "A staging control" of `docs/design.md` and of its Korean edition says so, a change `## Rule changes` does not hold. Judged against that row, whose control "is greyed only while its own act is on its way".
- **The case "reads the index once the daemon has answered a stage" opens its source again through the chooser**, where `## Removes` has it change the file before "Refresh". A head that says something new keeps its buttons, so a changed file no longer takes the mark away.

Gaps of the frame, filled:

- What becomes of a pull request comment's place once its list was drawn. Before, any read again dropped its sentence and its marks. The tab now keeps the place and says at each list what `commentPlaceSays` gives, such as that the branch moved. A file whose lines did not change keeps the marks it was drawn with, by A1. The round reads it.
- What stands while a refused list is read again: the refusal, until the answer. "Reading the changes." is said only until a source's first answer, as the sentence in `docs/design.md` has it.

Choices taken from the rows `left to the build`:

- `#changes` carries `data-reading` while its list is asked for, and a `.diff-file` while its lines are. The style draws nothing for either. `test/answered-acts.ts` gives `NOTHING_READ` over them, which the changed cases wait for in place of a new bar.
- A head takes no address of `apps/desktop/src/renderer/keyboard.ts`, since its buttons stay and only its words change. "Open file" alone comes and goes, with the file's deletion.
- Comments that stated the old draw outside the ones *Scope* item 9 names: the head and the doc comment of `apps/desktop/src/renderer/commit-bar.ts`, the element's comment in `apps/desktop/src/renderer/line-comments.ts`, and the head of `apps/desktop/test/answered-acts.ts`.

For phase 2:

- `showIn` in `apps/desktop/src/renderer/diff-view.ts` is the one place that draws a file's lines, and it runs `keepPlace` around it. The line at the top is read and given back there. The new drawing is measured before the place is given back.
- `docs/architecture.md` and its Korean edition already say that a line's comment control gets the keyboard back by its line, as the frame's item for this phase has it. That holds once A15 is built.
- `apps/desktop/test/changes-place.test.ts` holds the world, the wrapped socket and `standsAt`. Its commits ask the daemon to read at once, through the second client.

The reds. In the first block each of the eight cases of `test/changes-place.test.ts` failed at an assertion of its own against the code before the phase, #952's second read during the first at `expected false to be true`, and the refusal kept after the folder came back at `the window never showed the list drawn after the folder came back`. The second block is older and holds three files. In it the case "reads its source again when the branch's head moves" of `test/diff-view.test.ts` and the comment's place in `test/pull-request-comments-view.test.ts` failed at the step this phase changed. Two later cases of that last file failed after it, one of them at a file the failed case had not written, and are no red of this phase. `<scratch>` stands for the build's scratch directory.

```
agentic red --from a36342760 --timeout 550 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/changes-place.test.ts </dev/null'" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as a36342760 holds them, exit 0 at HEAD 3b99d6ba9; 0 of 1 paths did not stand at a36342760, and 1 files of HEAD's were taken out; 46.9s)
```

```
agentic red --from a36342760 --timeout 550 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/changes-place.test.ts test/diff-view.test.ts test/pull-request-comments-view.test.ts </dev/null'" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as a36342760 holds them, exit 0 at HEAD b3ef79be3; 0 of 1 paths did not stand at a36342760, and 1 files of HEAD's were taken out; 90.6s)
```

The mutants, the first, third, fifth and sixth block at `437208044` and the others at `1409c4a4b`. `<T>` is the run of `test/changes-place.test.ts` above and `<H>` that of `test/hand-git-view.test.ts`. The first block broke `keepPlace` in six ways; its survivor, the list's last file where none is after the one that went, is red in the second block, after the case came to read the distance. The third broke the seams of `diff-view.ts`: the unchanged body, `handHeld` with and without the refusal, `giveListKeyboard`, `letMarksGo`, `measure`, the lines asked again, `standAt`, the head's words, the old drawing's `destroy` and the late answer. Its two survivors are red in the fourth block, `destroy` after the case came to count the editors, and the late answer with both of its guards taken out. The fourth block's survivor and the one of the fifth were second calls that took a mark away, and both calls are gone from the code. The sixth broke `giveFileKeyboard` and the bar's refusal, and the last `measure()` itself.

```
agentic mutate apps/desktop/src/renderer/changes-place.ts --out <scratch>/m1 --tests "<T>" (6 --replace pairs)
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (71.5s)
```

```
agentic mutate apps/desktop/src/renderer/changes-place.ts --out <scratch>/n1 --tests "<T>" --replace ' ?? filesIn(tab).at(-1)' ''
red: the cases failed against the mutation (exit 1) (20.9s)
```

```
agentic mutate apps/desktop/src/renderer/diff-view.ts --out <scratch>/m2 --tests "<T>" (11 --replace pairs)
agentic mutate: 11 mutants, 9 red, 2 SURVIVED, 0 with no verdict (260.8s)
```

```
agentic mutate apps/desktop/src/renderer/diff-view.ts --out <scratch>/n2 --tests "<T>" (4 --replace pairs)
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (51.9s)
```

```
agentic mutate apps/desktop/src/renderer/stage-controls.ts --out <scratch>/m3 --tests "<T>" (2 --replace pairs)
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (31.7s)
```

```
agentic mutate apps/desktop/src/renderer/diff-view.ts --out <scratch>/m4 --tests "<H>" (2 --replace pairs)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (181.2s)
```

```
agentic mutate apps/desktop/src/renderer/diff-editor.ts --out <scratch>/n4 --tests "<T>" --replace 'view.coordsAtPos(0);' ''
red: the cases failed against the mutation (exit 1) (21.1s)
```
