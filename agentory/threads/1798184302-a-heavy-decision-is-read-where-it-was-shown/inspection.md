# Inspection: 1798184302-a-heavy-decision-is-read-where-it-was-shown

Every run was made in a clone at the audited commit, in `apps/desktop`, the built-app files with `OWLERY_BACKGROUND=1`. "Broken" names a unit changed in that clone for the run and put back.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Round 4's finding 1 is fixed: a decision that comes into sight by itself more than five seconds after the person's last act is not read, and its merge is not asked | `trail/rounds/round-4.md`, the `answer:` of finding 1 | `node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts -t "round 4"` with `now - acted < ACT_MS` broken, and a scratch case on the same scene whose last act is a drag of selected text | does not hold. The case fails with the condition broken, and passes with it. But the fix's own `pressing` opens the way again. The browser ends the press of a text drag with `pointercancel` and sends no `pointerup`, so `pressing` stays set. Nine seconds later the hold's sentence went, the column grew and scrolled by itself, that scroll counted as an act, the decision was read and the merge was asked: 1 read and 1 merge, in two runs of two. With `pointercancel` clearing `pressing`, 0 and 0. The drag was the page's own, begun by the debugging port's mouse with the system's drag intercepted; what the system sends after a real drag was not measured |
| The first judged clause of a small change: a case fails with the change taken out | `apps/desktop/src/renderer/decisions-in-sight.ts` at `691dbfc39` | the file's cases with three conditions broken, one at a time | holds for what the cases reach: `ACT_MS`, the scroll under a held button, and the move with no button down each fail one case. No case ends a press by `pointercancel` |
| The second judged clause: no format another program reads changes | `691dbfc39` | read of its diff | holds |
| The view is brought to its first unread decision once, and a redraw keeps the place the person left | `apps/desktop/test/heavy-decision-view.test.ts:385` | `node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts`, then the case alone four times with what it read printed | does not hold: failed in the file's run (10 of 11 passed) and in four of four alone, `expected [ 1645, true ] to deeply equal [ 1578, true ]`. The case takes `left` at line 396 before the hold's sentence is drawn (its text 0 characters long, the column 186 points high), and reads the place again after it is (150 characters, 157 points). With the wait for the line's words that its sister cases take before the view opens, it passes. The slowed run of the file passed 11 of 11 |
| A decision under a dialog is not read | `trail/phases/phase-2.md`, the breaks of `decisions-in-sight.ts` | the case "is not read in a window behind another", with the hit test broken | holds: fails with "under a dialog" |
| An earlier daemon is told no look while a decision nobody saw stands | `trail/rounds/round-1.md`, the `answer:` of finding 6 | the case of S29, with `withholdsLook` broken in `looked()` | holds: fails |
| Without the records root or its `README.md` the hold brings back what is lost | `trail/rounds/round-3.md`, the `answer:` of finding 1 | `test/heavy-merge-head.test.ts` with the `rootOf` condition broken, at `8352e64ba`, whose unit has not changed since | holds: three cases fail |
| The head's record counts beside the worktree's | `trail/rounds/round-1.md`, the `answer:` of finding 1 | `test/pull-request-watch.test.ts` with the head's decisions left out, at `8352e64ba`, whose unit has not changed since | holds: seven cases fail |
| The judgment right before the call counts what the person has not read | `trail/phases/phase-1.md`, the break of `heavyReads.marked` | `test/merge-ask.test.ts` with every decision taken as read, at `8352e64ba`, whose unit has not changed since | holds: one case fails |
| A mended record, and a commit, make the merge judged again at once | `trail/phases/phase-3.md` and `trail/rounds/round-2.md`, the `answer:` of finding 1 | `test/heavy-reads-merge.test.ts` and `test/heavy-merge-mended.test.ts`, with each call broken, at `8352e64ba`, whose units have not changed since | holds: one case and two cases fail |
| The other cases of the read and the hold pass | `gaps.md`, the row on the whole suite | `heavy-reads`, `pull-request-watch`, `view-sight`, `merge-left`, `chain-store`, `view-decisions` and `pull-request-owed`; `heavy-merge-head` with `heavy-reads-merge`; `heavy-merge-mended` with `heavy-merge-walks`; `merge-ask` | holds: 135, 27, 19 and 14 passed |
| No form of a decision that does not read is taken for none | `changelog.md`, the bullet on a line Owlery cannot read | a scratch case of `unreadBeforeMerge` on 16 forms of `decisions.md`, at `8352e64ba`, whose unit has not changed since | holds: beside a head with an unread heavy decision each form holds the merge |
| Both rows of `## Removes` are gone | `frame/design.md` `## Removes` | read of the tree for the member and the case | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A heavy decision counts as read only where the person opened the work item's view with the decision shown. The owner took the read under *Read before merging* out on 2026-12-26 (`frame/questions.md` Q2, and the issue's comment of that day) | `apps/desktop/src/renderer/decisions-in-sight.ts`, `apps/desktop/src/daemon/heavy-reads.ts` | holds but for the way in of the first row above |
| The delegated merge stays held until then, and the line says why | `apps/desktop/src/daemon/chain/says.ts#recordHoldOf`, `apps/desktop/src/shared/merge-left.ts` | holds but for the same way in |
| Cases hold a decision listed in the inbox but never opened, and one opened | `apps/desktop/test/heavy-decision-view.test.ts`, its first case | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` `## Not done`, the entry that a person is taken to be there for five seconds after their last act | after a press that ended with no release told to the page, a scroll of the page's own counts as an act at any later time |
| `user-flow.md`, the ways out of "What do the hold's words ask of you?" | the words can also ask to take the branch out of another folder's `routing.md` (`apps/desktop/src/daemon/chain/says.ts#recordUnplacedSays`), which the flow does not draw |

```aicd
target: 96a3378583ba47eb88e063b786168afcc54113ed against c73ba859964433fc774cd3def1cd3f492bb318dd
Verdict: withheld reason: (1) round-4#1 does not hold, and a verifying round reads its next fix: in `apps/desktop/src/renderer/decisions-in-sight.ts` `691dbfc39` clears `pressing` at `pointerup` and at a move with no button down, and not at `pointercancel`, with which the browser ends the press of a text drag, so a later scroll of the page's own counts as the person's act, and a decision nobody was there for was read and its delegated merge asked nine seconds after the last act, which `changelog.md`'s bullet "A decision that arrives while its view already stands open needs a sign of you" says cannot be; (2) the case at `apps/desktop/test/heavy-decision-view.test.ts:385` reads the place the person left at line 396 before the hold's sentence it stands on is drawn, and failed in five runs of six; (3) no broad run at HEAD: `trail/gate.md` holds no run block, and the run beside this inspection had not ended
```
