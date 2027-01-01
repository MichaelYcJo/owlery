# Phase 2: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

The phase also mended the three findings of review round 2: finding 1 in `9fdce39ee`, finding 2 in `0bb104c0b` and `d5d24a7a0`, and finding 3 in `6c619a4b4`.

### How the strip follows the work

- **What the path is asked at.** The path is asked for anew where the head of the branch moved, or the branch or its base is another, and at no other change of a list (`pathKey` of `apps/desktop/src/renderer/view/path.ts`). Where the lists name no head, as for an archived work item, the newest commit and what the records say stand for it.
- **While a read is on its way.** The strip stands as it was drawn. One read of a strip is on its way at a time, so a person who runs through a list asks for the path they stop at. An answer for a head the branch has left is drawn, and the next is asked for.
- **What a press acts on.** It acts on the step the strip shows, also where the records have moved since. The sheet reads its records at the head by itself, and `stepLine` finds the step's line among them again after the sheet's answers came, the way the mend of #2187, `36cafe3fa`, finds a line. `release/next` at `37578610d`, which holds that commit, merged into this branch in a clone with no conflict.
- **Where the person comes back to a view.** The strip stands at once as they left it, for the 20 work items they looked at last. Dropping it, as the first build did, brought it in late above a heavy decision the person had read, and moved the decision by 36 px.

### Gaps of the frame filled

- S11 says that the choice of "Show every step" holds while the view is open. It also holds where the person leaves the view and comes back, as an opened list of kept findings does. Otherwise what stands under the strip stands elsewhere on each return.
- A strip that comes in late keeps the unread heavy decision a view opened to whole in sight (`keepInSight` of `apps/desktop/src/renderer/decisions-in-sight.ts`). At the column's top the engine holds no place, and the decision was pushed under the column's foot, so it did not count as read.
- A strip that comes in late, or grows, leaves in place what the person reads or is about to press (`apps/desktop/src/renderer/column-place.ts`). First that is what the person points at, with a pointer that moved since the work item was opened, then the control in sight that has the keyboard, and then, in a scrolled column, what follows the strip. The answer that the opening waits for holds the first two alone. The column keeps its scroll from one work item to the next, so whatever each opening held by itself would add up over them. The engine holds the first line in sight, which stands above the strip, so without this everything under the strip moved. The screenshot run at `c5c11772b` found it: the answer came 73 to 100 ms after the view asked, the strip came in 36 px high in the view of a work item under build, and the button of the kept findings went from 621 to 657 px with the column's foot at 659 px, under the inspection's part. At the base `ae2677538` nothing in that view moved. A button the person points at now stays under the pointer. One that nobody points at still moves with the answer the opening waits for, so the scene waits for the strip before it presses. A list's preview holds its column the same way.
- At the column's top and as a work item opens, with neither the pointer nor the keyboard on what stands in the column, what stands above the strip stays, and what follows it moves down once. A press there comes with the pointer on its target, which holds it where the column can scroll by the strip's height. A column that shows all it holds cannot, as a short work item's in a window 1,100 px high, and there the target moves down once too.
- A question past 80 characters and an answer past 40 are cut in the strip, and the whole line keeps all of both. Review round 2 named the limit: a question of an older table is a paragraph of up to 841 characters.
- A step with no line on the sheet opens its record at the sheet's top (`apps/desktop/src/renderer/step-record.ts`). A question has none, nor has a failed run that a failure's own record tells of, nor comments sent back. "Hide the record" gives the keyboard back to the step.
- Among the lines of one kind and record, a press opens the newest one that read the step's `commit`, and the newest one where none did.
- A work item that is at work and has no record yet shows no strip. One that was archived or merged and has none says so in a sentence. One whose branch is gone says that Owlery cannot read the branch's head, whatever became of its folder.
- A daemon of an earlier build gives no strip and no error (S24).

### Choices from the `left to the build` rows

*The value of each new token, and the distances in the strip and the board*: six tokens, `--shape-question`, `--shape-return` and `--shape-stack`, each with its `-fill`, in the three themes. They were read in the built app at 16 px in both appearances of each theme, and at 1440, 900 and 720 px of width.

*How the four files near the line limit are cut*: the strip is `path-strip.ts`, the record at the sheet's top `step-record.ts`, and what the strip holds `view/path.ts`, all under `apps/desktop/src/renderer/`. `renderer.ts` gains the entries of the new message alone.

### What the next phases need

- `drawAround` of `path-strip.ts` draws a view's parts around the strip, which stays in the page. The keyboard leaves a part before that part is taken out, since the engine lays the page out as it leaves and then holds the column's place by half the parts.
- A view reads the path through one strip. A board that draws many lanes needs a holder of its own for each, since a strip has one read on its way at a time.
- `markOf(step)` gives a step's mark, and `shortened(text, most)` of `apps/desktop/src/shared/path-words.ts` cuts a text at a word.
- The approval line's own places still read the newest records alone: an archived work item can say "Not read" at the crafter's place beside a path that shows "Phase 1". Phase 5 changes that place (H8).

### Seen red

The mutations of the built-app cases ran in a clone of the branch with the base and the mend of #2187 merged in, where `apps/desktop/test/path-strip.test.ts` passed before any break.

```
agentic mutate apps/desktop/src/renderer/view/path.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/view-path.test.ts'" --out <scratch>/view --replace 'branchHead ?? [' 'null ?? [' --replace 'step.outcome === "failed" && !step.onBase' 'step.outcome === "failed"' --replace 'const ASKS_DRAWN = 80;' 'const ASKS_DRAWN = 900;' --replace 'sameCommit(read, step.commit)' 'true' --replace 'workItem.archivedAt !== null || mergedWorkItem(workItem) ?' 'workItem.archivedAt !== null ?'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (16.0s)
```

```
agentic mutate apps/desktop/src/renderer/path-strip.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/path-strip.test.ts'" --out <scratch>/s --replace '    if (asked !== null) {' '    if ((asked as unknown) === 1) {' --replace 'if (workItem?.id === workItemId) held =' 'held =' --replace 'if (approval === undefined || stood === null || stood.parentElement !== place) {' 'if (true) {' --replace 'unknown === true || message === NOT_ANSWERED_SAYS ? null :' 'message === NOT_ANSWERED_SAYS ? null :' --replace 'whole.hidden = node === undefined;' '' --replace 'const presses = view !== null && (node.group' 'const presses = (node.group' --replace '    }, inGroup);' '    });'
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (339.2s)
```

```
agentic mutate apps/desktop/src/renderer/path-strip.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-strip.test.ts'" --out <scratch>/last-strip --replace '    kept.set(workItem.id, { held, choice });' '' --replace 'held.read === null || "refusal" in held.read' 'held.read === null' --replace 'else view.holding(draw);' 'else draw();'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (359.5s)
```

```
agentic mutate apps/desktop/src/renderer/path-strip.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-strip.test.ts'" --out <scratch>/last-blur --replace ' on.blur();' ' void on;'
red: the cases failed against the mutation (exit 1) (29.7s)
```

```
agentic mutate apps/desktop/src/renderer/sheet.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/path-strip.test.ts'" --out <scratch>/sheet --replace 'if (waits) stepReached =' 'if (false) stepReached =' --replace 'sheetLines(sheet).indexOf(line)' '0' --replace '?.focus({ preventScroll: true });' ';' --replace '      openStepRecord(workItem.id, step.record, keyword, from, backAsked?.recordsRequest ?? 0);' ''
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (335.6s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/path-strip.test.ts'" --out <scratch>/d --replace '          await recordsHead(held, noRecordsSays);
          throw error;' '          throw error;'
red: the cases failed against the mutation (exit 1) (527.5s)
```

```
agentic mutate apps/desktop/src/renderer/index.html --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-strip.test.ts'" --out <scratch>/last-css --replace '-webkit-line-clamp: 4; overflow-wrap: anywhere; }' '-webkit-line-clamp: 1; overflow-wrap: anywhere; }'
red: the cases failed against the mutation (exit 1) (50.7s)
```

The three breaks of the held column ran in a clone at `c55bbfd10`:

```
agentic mutate apps/desktop/src/renderer/column-place.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-strip.test.ts'" --out <scratch>/m1 --replace 'if (pointed !== null) return' 'if (Math.random() > 2) return' --replace 'if (on !== null && ' 'if (Math.random() > 2 && on !== null && ' --replace 'scroller.scrollTop === 0 || next === null' 'next === null' --replace '>= box.bottom ? null : { element: next' '>= 1e9 ? null : { element: next' --replace 'element.contains(part) ? null : ' '' --replace 'part.contains(element) ? part : element' 'element'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (241.9s)
```

```
agentic mutate apps/desktop/src/renderer/decisions-in-sight.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-strip.test.ts'" --out <scratch>/m2 --replace 'stood && !pointed &&' 'stood &&' --replace 'const pointed = keepColumn(scroller, part, change);' 'const pointed = false; change();'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (51.5s)
```

```
agentic mutate apps/desktop/src/renderer/list.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-strip.test.ts'" --out <scratch>/m3 --replace 'void keepColumn(previewDetail.parentElement!, strip, change)' '(void keepColumn, void strip, change())'
red: the cases failed against the mutation (exit 1) (61.4s)
```

`KEPT_PATHS`, the count of the work items whose path a view keeps, has no case.

### What the cases drive

Cases that drive another program:

- `apps/desktop/test/path-strip.test.ts` "draws each step of a short path": the read of the nodes stands on the daemon's answer, shown reached by the `until` for the three steps
- `apps/desktop/test/path-strip.test.ts` "stands in the short form for a long path": each press stands on the strip drawn before it, shown reached by `openLong`, `showEvery` and the `until` for the open or closed group
- `apps/desktop/test/path-strip.test.ts` "comes in above a heavy decision": the answer is kept back, shown by `keptBack(1)`; the read before it stands on the view with its decision, shown reached by the `until` for `[data-heavy]`, and the read after it on the strip, shown reached by the `until` for its nodes and two frames; the read with the pointer above the strip on the refusal, shown reached by the `until` for `.path-instead` and two frames
- `apps/desktop/test/path-strip.test.ts` "comes in late with what the person points at": each place is read on the view or the preview with its answer kept back, shown reached by `answerKept`, and read again on the strip, shown reached by the `until` for `.path-instead` and two frames
- `apps/desktop/test/path-strip.test.ts` "grows with what follows it where it was": the first read stands on the strip, shown reached by the `until` for its nodes, and the second on the last of three reviews, shown reached by the `until` for its node and two frames
- `apps/desktop/test/screenshots-views.ts` `build` and `kept-findings`: each shot stands on the strip of the path, shown reached by the `until` for `.path-node`
- `apps/desktop/test/path-strip.test.ts` "leaves the column where the person reads": the hand-over stands on the lists the page holds, shown reached in `beforeAll` by the `until` after its refresh; the read after it on the view drawn anew, shown reached by the `until` for the other title and two frames
- `apps/desktop/test/path-strip.test.ts` "brings the sheet to the line a step stands at": the reads stand on the opened record, shown reached by the `until` for `.record-text` and the one for the line at the sheet's top
- `apps/desktop/test/path-strip.test.ts` "brings an earlier run of the tests": each read stands on the record under the line that read the step's commit, shown reached by the `until` that finds that line, and the one for its place at the top
- `apps/desktop/test/path-strip.test.ts` "opens the record of a step that has no line": the read of the record stands on the daemon's answer, shown reached by the `until` for `.step-record .record-text`; the keyboard's read on the hidden record, shown reached by the `until` for its absence
- `apps/desktop/test/path-strip.test.ts` "reaches each step with Tab": the keys stand on the three steps, shown reached by the `until` for them; the read under the pointer on its hover, shown reached by the `until` for `:hover`
- `apps/desktop/test/path-strip.test.ts` "stands as it was until the path of a moved branch comes": the press stands on the kept answer, shown reached by `keptBack(1)`; the read of what was asked on the lists that name the new head, shown reached by the `until` for that head in `window.__late.lists`; each drawing on the answer handed over, shown reached by `nodesAre`
- `apps/desktop/test/path-strip.test.ts` "says why no record is read": the sentence stands on the refusal, shown reached by the `until` for `.path-instead`; the refusal handed over on the kept answer, shown reached by `keptBack(1)`; the path after it on the next answer, shown reached by `nodesAre`
- `apps/desktop/test/path-strip.test.ts` "draws the path of an archived work item in its preview": the absence of a strip stands on the answer handed over, shown reached by `keptBack(1)` and two frames; each preview on its own `until`
- `apps/desktop/test/path-strip.test.ts` "stands away with no error": the absence stands on the refusal handed over, shown reached by `keptBack(1)` and two frames
- `apps/desktop/test/path-strip.test.ts` "stands in a list's preview": each key stands on the line before it, shown reached by the `until` for the focused line; the count of what was asked on the second kept answer, shown reached by `keptBack(1)`
- `apps/desktop/test/path-strip.test.ts` "holds within its column": each measure stands on the theme, the appearance and the width, shown reached by the `until` for the three and two frames
- `apps/desktop/test/late-answers.ts` `quiet` and `letGo`: `quiet` is a wait for the page's own count of the answers it took, and `letGo` hands over what the page holds already
- `apps/desktop/test/screenshots-path.ts` `path` and `path-every`: each shot stands on the count of the nodes and on the lists that name the same head, shown reached by the `until` of the view; the reset of the branch at the end on the short form, shown reached by the `until` before it, and the next view on the strip without nodes, shown reached by the `until` after it
- none in `apps/desktop/test/gate-lines.test.ts`, `apps/desktop/test/path-short.test.ts`, `apps/desktop/test/path-words.test.ts`, `apps/desktop/test/view-path.test.ts`, `apps/desktop/test/work-path.test.ts`, `apps/desktop/test/path-records.ts`, `apps/desktop/test/themes.test.ts` and `apps/desktop/test/screenshot-command.test.ts`: calls and texts in the case's own process; `apps/desktop/test/work-path-reads.test.ts` and `apps/desktop/test/path-scene.ts`: gits the case starts and waits for; `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots.test.ts`: the two views' names in the lists the run reads
