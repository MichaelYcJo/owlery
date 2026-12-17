# Review round 1: 1797483336-a-dialogs-foot-covers-the-card-edge-on-the-hosted-runner

```iadd
target: f99daeafb against origin/release/v0.10.1
```

The round read issue #1416, `routing.md`, and the diff of `f2928dd67..f99daeafb` against the merge base `59a1f079e`, with the code the changed reading stands on: the foot's rule and the rule `dialog` in `apps/desktop/src/renderer/index.html:873` and `:880`, `--card-edge` in `apps/desktop/src/renderer/themes.css`, and `FRAMES_PAST` and `BuiltApp.start` in `apps/desktop/test/built-app.ts`. It then read the frame, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md`. This is the first round, so it carries no fact from an earlier one. `agentory/parity.json` is not declared.

## Findings

No finding. The round leaves nothing open. What comes due is the orchestrator's: its runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Confirmations

What matched: the change does what the issue's second *Done when* item asks, on the branch the work item took, that the case reads the edge in a way that holds on the runner too. The new reading at `apps/desktop/test/dialog-foot.test.ts:123-159` asks the page only for boxes (`getBoundingClientRect`) and for the dialog's computed `box-shadow`. Layout gives both in points, whatever the screen's pixels to the point, so the reading asks no question whose answer turns on the scale. The foot's rule at `apps/desktop/src/renderer/index.html:880` puts the foot exactly one point inside the card's left, right and lower side, and the computed spread of `--card-edge` is one point, so each side reads `inside` 1 against a width of 1 and passes (read). The diff touches no file under `apps/desktop/src`, so nothing a person sees changes (S7; `git diff --stat origin/release/v0.10.1...HEAD`, executed).

What matched: the issue's first *Done when* item, S1 and S5, read from the hosted runner after the draft's run ended. The `app` job of draft pull request #1423 (run 49993872125, job 154103905200) printed the line opening `PROBE-1416 ` with `"devicePixelRatio":1` and a display `scaleFactor` of 1. For `work-item-dialog` the card read `[385,845,126]` and the foot `[386,829,125]`, with the old reading's left point on `foot`, its right point on `dialog` and its lower point on `form`, as `frame/design.md` G3 measured at one pixel to the point on the owner's Mac. The same job passed `test/dialog-foot.test.ts`, 3 tests (executed: `gh pr checks 1423` and `gh run view 49993872125 --job 154103905200 --log`, read at its lines for `PROBE-1416` and `dialog-foot`). So the answer to `frame/questions.md` Q1 is its default, one pixel to the point, and the instance sentence this diff adds to `docs/testing.md` and `docs/testing.ko.md` names the runner's cause.

What matched: what worked before still works. The diff of the test file changes the type `Held` (line 25), the `edge` reading (lines 121-160) and the expected value (line 166), and leaves `scrolls`, `foot`, `wholeAtTop`, `roomAbove`, `wholeAtEnd`, `ground`, `lastAbove` and the file's second and third cases as they stood (read). The release branch has since taken #1383 at `b4f105bb0`, which this branch has not merged. Its diff from `59a1f079e` touches none of `apps/desktop/test/dialog-foot.test.ts`, `apps/desktop/src/renderer/index.html` and `docs/testing.md`, and adds no `<dialog>`; `git merge-tree --write-tree HEAD origin/release/v0.10.1` exits 0 (executed).

What matched: the tests protect the change. The seams the diff touches are the case's reading against the foot's rule and against `--card-edge`. The build's claims in `trail/phases/phase-1.md` hold the breaks of the rule's left margin, right margin and sticky lower offset, and of the token at two points, each red at both scales with the failure line naming the side, the part and the distance (read, as claims). The one seam no claim held is a part inside the foot whose box reaches the card's edge while the foot itself stands clear, which `apps/desktop/test/dialog-foot.test.ts:149` reads; the round broke it and the case went red (`## Probes`).

What matched: the changed reading is no case that acts before the app reaches the state it reads. Its one act on the app, the window's size, waits on the page's own `innerWidth` and `innerHeight` through `app.until` (`apps/desktop/test/dialog-foot.test.ts:45-48`). Its reads stand inside one evaluation after `showModal`, a set scroll and two frames (`FRAMES_PAST`, `apps/desktop/test/built-app.ts:120`), and `getBoundingClientRect` lays the page out before it answers, so no read stands on a span of time (read; `skills/code-review/when-a-case-acts.md`).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is named for a judgment of its subject (executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line and exited 0, so no case the change adds or changes is a `gated`, `unreached`, `unasserted` or `paired` candidate (executed).

The guard `no foot` at `apps/desktop/test/dialog-foot.test.ts:148` is pinned by no break of its own; the same case's `foot` field fails a dialog with no foot first, so the guard only words that failure again.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The closing of `gaps.md` rows 1 and 2 and of `frame/questions.md` Q1 on the draft's run, which the round read (`## Confirmations`, the line on the hosted runner). The same `app` job failed one case of another file, `test/files-view.test.ts` (the case that opens "asks nothing until its tab is in front", at its line 182), so the job as a whole failed. *Scope* item 5 reads such a failure as that file's and asks no rerun; whether it needs an issue of its own is not this work item's question. | `gaps.md` `## Not verified`, rows 1 and 2; `frame/questions.md` Q1 | the orchestrator |
| The issue's third *Done when* item and S6: the release's pull request's `app` job passing `dialog-foot.test.ts` after this work item merges. | `gaps.md` `## Not verified`, row 3 | the orchestrator of the release |
| The suite's label in the crafter's hand-back. The phase record says the typecheck was not run and does not name the suite as `unverified`; the round did not see the hand-back itself. The broad run is due after the rounds, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* orders it. | `trail/phases/phase-1.md:16` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/renderer/index.html --replace "calc(var(--space-7) - 1px) calc(var(--space-7) - 1px); background: var(--ground-raised); }" "calc(var(--space-7) - 1px) calc(var(--space-7) - 1px); background: var(--ground-raised); } dialog .row.end button { position: relative; top: var(--space-7); }" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts --bail 1" --cwd <root>/apps/desktop --timeout 2400 --out <scratch>/mutant-inner-lower`, in the work item's worktree at two pixels to the point, `<scratch>` being this round's scratch directory. The break moves each button of the foot 20 points down while the foot's own box stays one point inside the card. | `red: the cases failed against the mutation (exit 1) (1630.8s)`, nearly all of it the launcher's wait for the machine's slots. The first case failed: `edge` read lines such as `lower side: button.primary stands 0 points inside the card, the edge is 1 points` in each of the 27 dialogs, so the walk over the foot's inner parts at `apps/desktop/test/dialog-foot.test.ts:149` fails a part whose box reaches into the edge. `wholeAtTop` also read false in 17 of them. `index.html` stood as at HEAD after the run (`git diff --quiet HEAD -- apps/desktop/src/renderer/index.html`, exit 0). |
| `git merge-tree --write-tree HEAD origin/release/v0.10.1` | Exit 0: the release branch's commit `b4f105bb0`, which this branch has not merged, merges with it with no conflict. |
