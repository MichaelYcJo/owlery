# Review round 14: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 33d2ff1e0d6f077e4dc3ea81320f8cbf43a055d9, fixes fd2458752..33d2ff1e0
```

The round reads the words on questions that stand alone in the short form, the case of `diff-view.test.ts` that presses a commit under the path, and a merge of the base. Nothing is open.

## Findings

None.

## Confirmations

Round 13 closed its one finding `deferred #2006`, and the range does not touch its place, so no close is confirmed here.

**The words on the short form.** What matched: each new sentence against `shortNodes` and `betweenNodes`. Where every step between two kept ones is a question, `betweenNodes` gives each its node. Otherwise it gives the phases' node, the reviews' node or both, so one or two, and a question joins the phases, or the reviews where no phase stands there. Both editions of `docs/design`, H3 and the two comments of `path-short.ts` say that. `changelog.md` and `user-flow.md` no longer say that every older step stands in a group. Where a path has more than 14 nodes, "Earlier steps" takes the oldest, such questions among them, and the texts that name that group say so.

**The case of the commit's press.** What matched: the case was wrong and not the strip. With the strip in, 64 px high, and the column's scroll at 0, the row's middle stood at 690 px and the column's foot at 675 px, and the point held the inspection's part under the column. Nobody can press a row there, and a person scrolls to it. Without the strip the row stood in sight, so the case had passed by luck of the column's height. Where the strip comes in after a person's pointer moved onto the row, the column holds the row. With no pointer on it, it is the one move at the column's top that `trail/phases/phase-2.md` names as a limit. Waiting for the path and scrolling to the row is what a person does.

The case still fails where the press does nothing: with the row's opener made to do nothing, it timed out at the wait for the words of the commit in the Changes tab, which held none before the press.

**The merge.** What matched: it brings the suite's launcher, its tests, `docs/testing` and another part's records, and touches no file of the path.

Cases that drive another program: `apps/desktop/test/diff-view.test.ts` "opens a commit pressed in the view's commits": the press of a commit stands on the path above it, shown reached by the `until` for `.path-node`, and on the row scrolled to the column's middle in the same call; what the press did, on the words of the Changes tab that name the commit, shown reached by the `until` for them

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
| `node scripts/test-in-electron.mjs test/path-short.test.ts test/diff-view.test.ts` | 28 passed |
| the same case with the opener of a commit's row in `apps/desktop/src/renderer/shared.ts` made to do nothing | 1 failed, "the window never showed the fix's commit in the Changes tab" |
| `node scripts/documents-check.mjs` | exit 0 |
