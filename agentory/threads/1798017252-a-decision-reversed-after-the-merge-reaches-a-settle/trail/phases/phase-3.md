# Phase 3: 1798017252-a-decision-reversed-after-the-merge-reaches-a-settle

## What this phase found

The frame held against the tree but for its words on when a reversal was made. What follows is what a reader acts on beyond the plan's cells.

**The words follow the merged commit.** A reversal made before the merge on a branch that was not pushed again reads the same as one made after it. So the row, the dialog, the documents and `changelog.md` say that the commit that merged does not hold the reversal, and none of them says when it was made. The items of `## Rule changes` in `frame/design.md` say "made after the merge", so the documents differ from them in these places, in both editions:

- `docs/architecture.md`: the first item points to a rule that opens "A reversal the merged commit does not hold", and that rule opens so. The rule also names the two ways a reversal comes to be late. It says that the preview says the sentence too, that the draft says what the row says of the merged commit, that the issue goes to the repository `origin` names, that nothing is pushed, and which refusals a worktree adds. It names `apps/desktop/test/view-decisions.test.ts` in its `check:` beside the two files the item names.
- `docs/design.md`, the row "The dialog of a carry": the sentence says "whose reversal the merged commit does not hold, or may not hold", and adds that the dialog says nothing of the settle and where the keyboard goes at a close.
- `docs/product.md`: "Where the commit that merged does not hold the reversal" stands for "Where the work item had merged by then".
- `docs/design.md` has one paragraph no item asks for, on the merged work item of the screenshot scene.

**Choices taken from a `left to the build` row of `frame/plan.md` *Alternatives considered*.**

- The words. A row whose reversal is late says "The commit that merged does not hold this reversal, so no stage takes it in and no settle reads it." Where the clone lacks that commit, it says "This clone does not hold the commit that merged, so Owlery cannot tell whether a settle reads this reversal. Where one does, the dialog of the settle offers to carry it too."
- The screenshot scene. No view showed the new state: the scene's one merged work item held no decision, and the view `carry` opens from the settle alone. The scene now commits a decision to that work item's record before its merged commit, and the reversal after it, so the view `merged` shows the sentence and the press. No view was added for the dialog opened from the view, which differs from `carry` in the sentence under its heading and is held by `apps/desktop/test/late-reversal-carry.test.ts`.

**Gaps of the frame, filled**, each for the round to read.

- What the person typed, and what is said again at the next opening, is kept apart for a carry in the main checkout and one in a worktree, since both can be offered for one decision where the clone lacks the merged commit. Judged against `docs/design.md`, the row "The dialog of a carry". No case holds this.
- The dialog closes where its work item leaves the window's lists, as it closes where its repository does. Judged against the same row.
- A redraw of the view keeps the keyboard on the row's press, and a close gives it back there. Judged against `docs/design.md`, the same row, on the settle's own row.
- A carry made from the view is said in the status line, also where the person opened the dialog of the settle meanwhile, since the dialog of the carry said it would be.

**What the scene's change costs.** The reversal's commit follows the cleared one, so the view `merged` reads its inspection as lapsed and offers "New inspection" beside "Archive". It is what the window does today for any commit after a merge, so also for the carry's own. The scene no longer shows a merged work item with an intact seal.

**`user-flow.md` was written in this phase**, as the plan's row and the orchestrator's handoff say, and not after the rounds.

**Seen red.** What the new cases call is new, so the mutations below stand in place of a `seen red` run.

**Mutation claims**, run in `apps/desktop`, `<scratch>` being the phase's scratch directory. The seams broken are the page's message to the daemon, the wiring in `renderer.ts`, and the call from `shared.ts` to the view.

The words of the row and of the dialog:

```
agentic mutate src/renderer/view/decisions.ts --replace 'state === "reversed" && late?.' 'late?.' --replace 'late.known ? LATE_SAYS : LATE_UNKNOWN_SAYS' 'LATE_SAYS' --timeout 3000 --tests "node scripts/test-in-electron.mjs test/view-decisions.test.ts" --out <scratch>/m-decisions
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.9s)
agentic mutate src/renderer/view/carry.ts --replace 'target.workItemId !== undefined),' 'false),' --replace 'target.workItemId === undefined ? "the settle' 'true ? "the settle' --timeout 3000 --tests "node scripts/test-in-electron.mjs test/view-carry.test.ts" --out <scratch>/m-words
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

The dialog's page and the row, where `A` is `node scripts/test-in-electron.mjs test/late-reversal-carry.test.ts`:

```
agentic mutate src/renderer/carry.ts --replace '...(workItemId === undefined ? {} : { workItemId }), ' '' --replace ' && (workItemId === undefined || held.workItems.some((item) => item.id === workItemId))' '' --timeout 3000 --tests "$A" --out <scratch>/k-carry
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (176.8s)
agentic mutate src/renderer/shared.ts --replace 'if (late && carry) {' 'if (late) {' --replace 'if (late) element.append(part("late", late.says));' '' --timeout 3000 --tests "$A" --out <scratch>/k-shared
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (178.9s)
```

The view and the wiring. Mutant 3 of the first and mutant 2 of the second survived:

```
agentic mutate src/renderer/work-item-view.ts --replace '  if (carrying !== undefined) carryPress(carrying)?.focus({ preventScroll: true });' '' --replace '  if (made !== null) tell(made);' '' --replace '  if (held.viewing === workItemId) carryPress(String(decision))?.focus();' '' --timeout 3000 --tests "$A" --out <scratch>/k-view
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (66.7s)
agentic mutate src/renderer/renderer.ts --replace 'target.workItemId === undefined ? backToSettle : backToView' 'target.workItemId === -1 ? backToView : backToSettle' --replace 'target.workItemId === undefined ? tellCarry(target, says, made) : tell(says)' 'tellCarry(target, says, made)' --timeout 3000 --tests "$A" --out <scratch>/k-renderer
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (74.7s)
```

After the case drew the view again under the open dialog, and another opened the settle's dialog while the carry ran:

```
agentic mutate src/renderer/work-item-view.ts --replace '  if (held.viewing === workItemId) carryPress(String(decision))?.focus();' '' --timeout 3000 --tests "$A" --out <scratch>/j-view
red: the cases failed against the mutation (exit 1) (789.2s)
agentic mutate src/renderer/renderer.ts --replace 'target.workItemId === undefined ? tellCarry(target, says, made) : tell(says)' 'tellCarry(target, says, made)' --timeout 3000 --tests "$A" --out <scratch>/j-renderer
red: the cases failed against the mutation (exit 1) (70.6s)
```

**The real run.** `apps/desktop/test/late-reversal-carry.test.ts` drives the built app and its daemon with real git, with run folders and a worktrees root of its own, and a stand-in for `gh` alone. Its branch was taken by squash and its record removed from `main` after. A reversal by the view's own press shows the sentence and "Carry to an issue…". The dialog opens on the worktree's draft, and a carry to a new issue ends in `chore: carry a reversed decision to #12` on the work item's branch with the trailer `AICD-Routing: 1-merged`, while `main` stays where it was. A carry to a number, refused at first by `gh`, is made at the next press.

**The screenshot run.** `pnpm run screenshots` in `apps/desktop`, three passes of the theme night-watch in both appearances, exit 0 each: with the change, with `apps/desktop/src/renderer` as it stood at `4dc11928f` on the same scene, and with the change again once the scene put the right column's scroll back. `screenshots/before/` and `screenshots/after/` hold the view `merged` of the first two. A comparison of all 198 images named no other view the change draws differently. It named eight images of views drawn after `merged`, whose right column had kept the scene's scroll, which is what the third pass repaired.

**The set run.** The 93 test files `tests-reading.mjs` prints for the phase's changed paths, the files of the built app among them, run in `apps/desktop` at `55f2124c7` as `node scripts/test-in-electron.mjs --bail=0 <the files>`, exit 1:

```
 Test Files  1 failed | 80 passed | 12 skipped (93)
      Tests  1 failed | 845 passed | 20 skipped (866)
```

The failed case is "opens the draft's page on GitHub at a press of its row, and at Return and Space with the keyboard on it, and selects no line" of `test/draft-releases-view.test.ts`: the key was not sent in 30 s, since the keyboard was on the page's body and no longer on the draft's row. The file run alone at the same commit gave `Tests  7 passed (7)`, exit 0. The phase changes nothing that draws the inbox's list. A redraw of the list between the case's `focus()` and its key would leave the keyboard so, and no run showed that it was one.

`test/korean-input.test.ts`, whose app opened no window in phase 2's set, passed twice in this phase: beside the new case's file, and in this set.
