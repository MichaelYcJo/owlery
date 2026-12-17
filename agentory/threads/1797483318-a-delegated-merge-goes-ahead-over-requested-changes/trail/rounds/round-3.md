# Review round 3: 1797483318-a-delegated-merge-goes-ahead-over-requested-changes

```iadd
target: 5caaa8346, fixes 825094b5b..5caaa8346
```

This is a verifying round. It read round 2's record first, then issue #1359 through `gh issue view` and `routing.md`. The range after round 2's target holds two merges of the base, so the round reviewed as `skills/code-review/merge-round.md` states. It read the branch's own commits `803fe98ee`, `10662e00c`, `2e8246d86` and `1aa47fef7`. It read the resolution of `cbdc28197` against both of its parents, `1aa47fef7` and `dee2984df` (#1342's squash). It read `5caaa8346` against `cbdc28197`; that merge took #1407's squash `dbb2d7616` with no conflict. The round reached its answers to stage 1 before it opened the frame, `gaps.md`, `changelog.md`, the phase records and round 1's record at the target. The branch's worktree is written `<root>` below, and this round's scratch directory `<round-3>`.

Carried from earlier rounds and not established again: round 2's reading of the policy root's merge in `docs/iadd.md` and `docs/iadd.ko.md`, which the range does not touch, and where the press, the watch's read and the line's rule live. Phase 1's record claims a mutation run of the press's drop of H1, the stored `changesHold` (`trail/phases/phase-1.md:86`). The line it replaced no longer stands after `cbdc28197`, because the press now drops H1 in the helpers `afterRead` and `withoutHeld`. So the round broke both helpers again itself (*Probes*). Every verdict below is this round's own.

The round ran no screenshot run and no whole suite. It looked at the shots by reading the files the fix pass committed, and round 1's foot-of-section shot at `825094b5b`.

## Findings

### 1. No case holds that the press drops `changesHold` where its read after the merge fails

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-merge-pull-request.ts:267`, `apps/desktop/test/daemon-merge-pull-request.test.ts:165-191`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/watch-merge.test.ts` in `<root>/apps/desktop` with `changesHold: _changes, ` taken out of `withoutHeld` (32 of 32 passed, exit 0), and again with it taken out of `afterRead` (1 failed, exit 1); read `apps/desktop/src/daemon/daemon-merge-pull-request.ts:183-208`, `apps/desktop/src/daemon/daemon-pull-request.ts:568-575`, `apps/desktop/src/shared/line-state.ts:180`, `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/frame/design.md` *Scope* item 3 and H1
```

Why it matters: *Scope* item 3 says the press "drops H1 where it drops `held`", and H1 says "The watch's read and the press drop it where they drop `held`" and that it stands "only on an open pull request". The resolution of `cbdc28197` keeps that promise on each arm of the press. The read before the merge and the read after it go through `afterRead`. The arm where the read after the merge fails goes through `withoutHeld`, and the resolution added `changesHold` to what both helpers drop. Where the store holds another pull request, the press stores nothing. The code is right on every arm. A case holds only the arm that reads: with `changesHold` left in `afterRead`, the case of `watch-merge.test.ts` "merges at a person's press of Merge over a request for changes ... (#1359 Scope item 3)" fails on `expected [ undefined, [ 'dana' ] ] to deeply equal [ undefined, undefined ]`. With `changesHold` left in `withoutHeld`, every case of both files passes. So a later edit of `withoutHeld`, the helper #1342 owns, can take the drop out with no case failing.

By the code, the arm is likely reachable; the round read this and did not run it. The press ends its turn of the base before its read after the merge (`daemon-merge-pull-request.ts:194-200`). A read of the watch that waited for that turn can then read the reviews and store `held` and `changesHold` on the open pull request (`daemon-pull-request.ts:575`). The store guard lets that store through where the read began after the press's first write. The press's failed read then stores over it. What a person sees does not change today: the line's row `changes` needs an open pull request (`line-state.ts:180`), and the press stores the pull request merged. That is why the severity is `should` and not `must`. The orchestrator asked whether such a case is owed. It is owed, because the frame states this drop as a promise, and the round's break shows that no case holds it.

The case belongs beside the case "S4 of #1342" at `daemon-merge-pull-request.test.ts:165`, which holds the same arm for `held`. That case's hold comes from a head with no cleared inspection, before the merge's turn, so it never reaches the reviews read. The new case needs the watch to reach that read after the press's turn ends. The round did not read enough of the stand-in to write the case whole, so the fix is described in steps, with the one assertion it adds:

```text
In apps/desktop/test/daemon-merge-pull-request.test.ts, after the case "S4 of #1342":
1. Start from `pressing` on a work item whose routing answers `Merge` `Owlery` at a head
   that holds a cleared inspection, so the watch's merge read takes the base's turn and
   reads the reviews. NOT READ IN THE TREE: how the cleared world delegates its merge
   without a commit that lapses the inspection; `watch-merge.test.ts#watching` does it
   for its own world.
2. Have the stand-in answer the reviews read (`p.gh.answer("reviews", ...)`, the kind
   `chain-run.ts#GH_CALLS` names) with dana's review in the state CHANGES_REQUESTED,
   in the shape `watch-merge.test.ts#reviewsOf` writes.
3. Hold `gh pr merge`, press, and once the merge is asked send `readLists`, so the
   watch views the pull request open and waits for the turn the press holds.
4. Have the press's `pr view` after the merge fail, held until the watch has stored
   `changesHold` ["dana"]. NOT READ IN THE TREE: whether one answer can be both held
   and failing, and how the stand-in tells the watch's `pr view` from the press's.
5. Let the press's read go, and assert:
     const { held: _, changesHold: _changes, ...kept } = before!;
     expect(p.c.workItem(p.a.id)?.pullRequest).toEqual({ ...kept, state: "merged" });
   where `before` is the pull request stored once `changesHold` stood.
```

The case is seen red with `changesHold: _changes, ` taken out of `withoutHeld` (`daemon-merge-pull-request.ts:267`), and its failing line names `changesHold`. Where the stand-in cannot order the two reads as step 4 asks, the fix pass may take any order that reaches the same store. The case must still go red on that break alone.

```iadd
verdict: fixed ee70239a1
location: `apps/desktop/test/watch-merge.test.ts`
answer: Added the case "stores the pull request merged with no request for changes where the press's read after the merge fails, though the watch's merge read stored one once the press's turn of the base ended" to apps/desktop/test/watch-merge.test.ts, not beside S4 in daemon-merge-pull-request.test.ts: the world that delegates its merge at a cleared head without a commit that lapses the inspection (delegatedCleared) and the stand-in that keys the reviews read stand in watch-merge.test.ts alone, and the press's world there commits the routing change, which lapses the inspection (read from the press's refusal when I tried it). The case holds the press's merge, sends readLists so the watch views the pull request and waits for the press's turn, holds the press's read after the merge with a new stand-in flag view-fails-<n> (the stand-in's pr view fails with exit 1 after view-held-<n>, set after the watch's own view), releases the merge, waits until the watch stored changesHold ["dana"] again, releases the read, and asserts the stored pull request equals what it was with held and changesHold dropped and state merged. Before the release it asserts that the press's first write had dropped changesHold. Seen red with agentic mutate, with changesHold taken out of withoutHeld in apps/desktop/src/daemon/daemon-merge-pull-request.ts alone: red in 56 s, the failing line is the toEqual of the stored pull request ("expected { number: 1, ...(12) } to deeply equal { number: 1, ...(11) }", the extra field being changesHold), every other case of test/watch-merge.test.ts and test/daemon-merge-pull-request.test.ts as before; the file was restored by the command. The case passes unmutated (executed). The two details the record marked not read: one answer can be both held and failing, by the stand-in's own flags; the stand-in tells the watch's pr view from the press's by the order, so the flags are set once the watch has viewed.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `10662e00c` commits `night-watch-dark-finished.png` and `night-watch-light-finished.png`. The round read the dark shot: under "Checks passed", "records" and "inspection", it draws "Owlery holds the merge while the changes lee requested stand: it merges once lee approves or the request is dismissed on GitHub, and "Merge" in the work item's view merges over it." whole, beside "Merge". `gaps.md:8` names both files. The class the finding named was the views that draw this work's new texts. The inbox, the finished view, the view of the comments and the view of the button's sentence now each have a shot of the text they draw. The answer's sentence on the other views of the right column is a nit below.

```iadd
confirms: round-2#2
```
What holds, read: the view `pull-request-comments` scrolls to the failed check's row again (`apps/desktop/test/screenshots-comments.ts:77-81`). Its committed dark shot draws the row of "records" with its pick ticked, lee's row ticked and kim's row. The new view `pull-request-merges-over` runs the same front, `showComments` (`:53-63`), and scrolls to the foot of the section (`:82-88`). Its dark and light shots end "It merges over the changes lee requested." beside "Merge". Each statement the finding listed now matches the tree:
- `VIEWS` and its comment hold the view (`apps/desktop/test/screenshots.ts:11-12`; 85 names at the target, 84 at `825094b5b`, counted with `grep -o`).
- `apps/desktop/test/screenshot-command.test.ts` holds both file names and the count 510, which is 85 views by six theme-and-appearance pairs.
- Both editions of `docs/design.md` list both views.
- `docs/design.md:660` and its Korean twin say the comments view shows the comments' texts and name the new view.
- `docs/design.md:662` ("draws the check's pick beside the comments") is true of the shot.
- `docs/design.ko.md:592` ends "내놓습니다." again.

What matched: the merge `cbdc28197` keeps both parents' intent in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, read and executed. #1342's side stands whole: the press reads first and then sets its fields over the pull request the store holds at each write (`store`, `:256-263`). This work's side is the drop of H1 where `held` drops, which the resolution moved into both helpers (`:266-274`). On each arm:
- The read before the merge stores `afterRead(current)` under what `gh pr view` gave. `Viewed` carries no `changesHold` (`apps/desktop/src/daemon/github.ts:398`), so nothing a read did not give again stays.
- The read after the merge that answers does the same, and the break of `afterRead` turns the case of Scope item 3 red.
- The read after the merge that fails stores `withoutHeld(current)` with the state `merged`. Finding 1 names the case it lacks.
- Where the store holds no pull request at the address, the press stores nothing. Its answer is built from `read`, which `afterRead` already stripped.

No other unit of the branch's diff meets #1342's change. The edits #1342 made to the comments of `daemon-pull-request.ts` (`:427-428`, `:462`, `:688-689`) name the press of "Merge" as a store that replaces the one the watch began from. That holds for the branch's drop of `changesHold` at the watch's read (`:448`).

What matched: the merge `5caaa8346` meets nothing of this work, read. It brings `github-stand-in.ts`, its cases, `merge-pull-request-cases.ts` and one line of `daemon-drafts.test.ts`. The branch changes none of these files. The one file of the branch that `pressing` serves, the stand-in of `chain-run.ts`, is not among them.

What matched: whether the fixes do what round 2 asked, read. `10662e00c` and `2e8246d86` change test scaffolding, docs, `gaps.md` and the shots, and no code under `apps/desktop/src`. The only change to `apps/desktop/src` in the range is the resolution above.

What matched: whether what worked before still works, executed. Under each break, every case of `daemon-merge-pull-request.test.ts` and `watch-merge.test.ts` that the break does not reach passed: 32 of 32, and 31 of 32 (*Probes*). #1342's cases S1, S2, S4, S6 and S8 are among them, and so is the case of #71 that keeps a set aside landing while the press asks `gh`.

What matched: the seams the fix range touches, from its diff. The scaffolding of the screenshot run has no seam under `apps/desktop/src`. The resolution's seam is the press's drop of H1 in `afterRead` and `withoutHeld`. The round broke both; the break of `withoutHeld` is finding 1.

What matched: the crafter's and the orchestrator's labels are honest, read. Round 2's closes say the screenshot command ran once at the fix's tree and the count case passed after `2e8246d86`. No record calls the suite passed. The spawn prompt labels the orchestrator's typecheck and its run of four files at the resolution as executed, and the round took neither again.

The view `pull-request-merges-over` calls `showComments` right after the view `pull-request-comments` left the same work item. The renderer keeps the picks of a work item until another work item's view opens (`apps/desktop/src/renderer/pull-request-comments.ts:59-61`). So the second view's clicks at `apps/desktop/test/screenshots-comments.ts:62` untick the two boxes the first view ticked. Its committed shots draw "Hand to the crafter" and "Set aside" disabled, where round 1's shot of the same foot at `825094b5b` drew them pressable. The comment at `:61`, "so the shot holds both boxes ticked and the buttons pressable", therefore holds for the first view only. The shot draws a true state of the window, since no ticked box stands in its frame, and no frame sentence or document line asks for pressable buttons in that view. So the round opens no finding on it.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The range changes only comments that #1342 brought in, and the file still holds the pull request subject alone: the stage, the watch and the delegated merge, as its header states (809 lines, 806 at the merge base).

One subject: `apps/desktop/test/chain-pull-request.test.ts` The range does not change it, and it still holds the cases of the pull request stage of a work item's chain alone (838 lines, 836 at the merge base).

The case candidate `unreached export apps/desktop/test/chain-run.ts:147 GH_CALLS` stands, as round 2 found: no file imports this `GH_CALLS`, `chain-run.ts` reads it for `GhKind` and `callKind`, and its `export` stood at the merge base.

The case candidate `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` stands. Only its own file reads it, for the type `View` (`:13`) and in `shots` (`:44`). Its `export` stood at the merge base, and the line is in the diff only because `10662e00c` added one view's name to the list.

## Nits

| What differs | Location |
|---|---|
| The row says "The other views that draw the finished work item's right column draw the same sentence in the same place". The views `check-failed`, `pull-request-comments` and `pull-request-merges-over` draw another hold's sentence there, the failed check's: the committed `pull-request-merges-over` shots draw "The check records failed on the pull request's head, so Owlery does not merge it." | `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/gaps.md:8` |
| The overlap correction row names this branch's conflicts with #1374 in three screenshot files alone. Since `10662e00c`, `git merge-tree` reports conflicts with #1374's branch in `docs/design.md` and `docs/design.ko.md` too, and with #1350's branch in `apps/desktop/test/screenshots-comments.ts`, where #1350 adds a wait inside the front this work moved into `showComments`, which both views now run. Git shows each conflict at the merge. | `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/frame/plan.md` *Judgments of the run* |
| The row of #1407 gives #1359 as merging first and says S14's case "may stand" in `apps/desktop/test/daemon-merge-pull-request.test.ts`. #1407's squash `dbb2d7616` merged first, and this branch merged it in `5caaa8346`. The branch changes no line of that file, because S14's press case stands in `watch-merge.test.ts`. | `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck at the target, which the spawn prompt reports exited 0 at the resolution. The round did not run it, since the typecheck belongs to the broad gate. | `apps/desktop` | the orchestrator |
| The broad gate, the suite labelled `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, in `<root>` | exit 0; named `apps/desktop/src/daemon/daemon-pull-request.ts` (809 lines, 806 at the merge base) and `apps/desktop/test/chain-pull-request.test.ts` (838, 836) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, in `<root>` | exit 0; two lines, `unreached export apps/desktop/test/chain-run.ts:147 GH_CALLS` and `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` |
| Break of `withoutHeld`: `changesHold: _changes, ` taken out at `apps/desktop/src/daemon/daemon-merge-pull-request.ts:267` through the `Edit` tool, then `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/watch-merge.test.ts` in `<root>/apps/desktop`, then restored | exit 0; 32 of 32 passed; no case failed |
| Break of `afterRead`: `changesHold: _changes, ` taken out at `apps/desktop/src/daemon/daemon-merge-pull-request.ts:272` through the `Edit` tool, the same command, then restored | exit 1; 31 passed, 1 failed: `watch-merge.test.ts` "merges at a person's press of Merge over a request for changes that holds the watch's merge, and drops whose request held it with the hold (#1359 Scope item 3)", `AssertionError: expected [ undefined, [ 'dana' ] ] to deeply equal [ undefined, undefined ]`. `git -C <root> status --porcelain` printed nothing after the restore |
| `git -C <root> show 825094b5b:agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/night-watch-dark-pull-request-comments.png > <round-3>/old-comments.png` | round 1's foot-of-section shot, read beside the committed `pull-request-merges-over` shots |
| `git -C <root> merge-tree --write-tree --name-only HEAD origin/fix/1350-a-new-failed-check-event-shows-an-earlier-refusal` | exit 1; conflict in `apps/desktop/test/screenshots-comments.ts` |
| `git -C <root> merge-tree --write-tree --name-only HEAD origin/fix/1374-stopped-pull-request-stage-restart` | exit 1; conflicts in `apps/desktop/test/screenshots-app.ts`, `screenshots-views.ts`, `screenshots.ts`, `docs/design.md` and `docs/design.ko.md` |
| `git -C <root> merge-tree --write-tree --name-only HEAD origin/fix/1408-the-inspection-sheet-scrolls-sideways-at-least-width` | exit 0; no conflict |
