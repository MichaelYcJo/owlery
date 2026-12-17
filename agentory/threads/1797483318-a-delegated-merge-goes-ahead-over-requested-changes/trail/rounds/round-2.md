# Review round 2: 1797483318-a-delegated-merge-goes-ahead-over-requested-changes

```iadd
target: 825094b5b, fixes 91360a0bb..825094b5b
```

This is a verifying round. It read round 1's record first, then issue #1359 through `gh issue view`, then `routing.md`. The range after round 1's target holds a merge of the base, so the round reviewed as `skills/code-review/merge-round.md` states. It read the branch's own commits `a5c6bc0ee`, `230a08640`, `a6dfe39df` and `825094b5b`, and the resolution of the merge `3b9e3b970` against both of its parents. It reached its answers to stage 1 before it opened the frame, `gaps.md`, `changelog.md` and the phase records at the target. The branch's worktree is written `<root>` below, the scratch directory of fix pass 1 `<fix-1>`, and this round's scratch directory `<round-2>`.

Carried from round 1 and not established again: the breaks of the build's seams that the phase records claim, since the range changes no code under `apps/desktop/src` but the merge's own text of `apps/desktop/src/renderer/view/line.ts`; and where the press, the watch's read and the line's rule live. Every verdict below is this round's own.

The round ran no screenshot run and no case of the suite. Its look at the shots is a read of the files fix pass 1 committed, of the shots the crafter's run left in `<fix-1>/shots2/`, and of the shots two other work items of the release committed on their branches.

## Findings

### 1. The finished work item's view now draws the hold's sentence, and the pull request carries no shot of that view

```iadd
severity: must
kind: unforeseen defect
location: `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots`, `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/gaps.md:8`
evidence: executed `git -C <root> ls-files 'agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/*'` (lists the two appearances of `inbox` and of `pull-request-comments` alone); read `<fix-1>/shots2/night-watch-dark-finished.png` (the crafter's run of fix pass 1, with the scene change), `apps/desktop/src/daemon/merge-reviews.ts:71-76`, `apps/desktop/src/daemon/chain/pull-request.ts:151`, `docs/design.md:573`, `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/frame/plan.md:48`
reopens: round-1#1
```

Why it matters: round 1's finding 1 stands on `docs/design.md` *A pull request that changes the window carries its screenshots*, which asks for "a screenshot of each view it changed" (`docs/design.md:573`). The `left to the build` row at `frame/plan.md:48` asks for a set "that shows each view the change draws". Round 1 named two new texts because the scene held no delegated merge. The fix gave the scene one. So the finished work item's view now draws a third new text of this work: the hold's sentence, which `changesHeldSays` composes (`apps/desktop/src/daemon/merge-reviews.ts:71-76`) and `mergeOwed` stores as `held` (`apps/desktop/src/daemon/chain/pull-request.ts:151`). In the crafter's run, the view `finished` draws under the checks "Owlery holds the merge while the changes lee requested stand: it merges once lee approves or the request is dismissed on GitHub, and "Merge" in the work item's view merges over it." The work item commits no shot of that view. So the pull request's reader and the inspector never see the sentence drawn, and it is the one place the window says the whole hold with the login. The close of round 1's finding 1 therefore does not hold for the class the finding named.

The sentence is drawn whole, and it names lee. That also answers part of what the inbox shot cannot show: the inbox cuts the line's second row before the login (*Not judged* below).

The view `finished` already draws the sentence at the fix's tree, so the fix is a shot and a row, with no change of the scene:

```text
1. Take the view "finished" in Night watch's dark and light appearances, from a
   run of `pnpm --filter @owlery/desktop run screenshots` at the fix's tree, and
   commit night-watch-dark-finished.png and night-watch-light-finished.png under
   agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/.
   Read both for the sentence "Owlery holds the merge while the changes lee
   requested stand: ..." under the pull request's checks.
2. gaps.md:8, after "hold the button's sentence.", add:
   `screenshots/night-watch-dark-finished.png` and its light twin hold the hold's
   sentence, whole and naming lee, under the pull request's checks.
3. The views that draw the finished work item's view with its right column
   (its tabs among them) draw the same sentence in the same place. The fix pass
   says in its answer which of them it took and why one view shows the words.
```

```iadd
verdict: fixed 10662e00c
answer: Committed night-watch-dark-finished.png and night-watch-light-finished.png from a run of the screenshot command at the fix's tree (OWLERY_BACKGROUND=1, exit 0, 170 shots), and read both: under the pull request's checks they draw "Owlery holds the merge while the changes lee requested stand: it merges once lee approves or the request is dismissed on GitHub, and "Merge" in the work item's view merges over it." gaps.md names them. The view finished is the one taken to show these words, since the views that draw the finished work item's right column draw the same sentence in the same place and the pull request carries no second shot of it.
```

### 2. The view `pull-request-comments`, now scrolled to its foot, leaves the failed check's row, its pick and three of the four comments out of its shot

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots-comments.ts:13-19`, `apps/desktop/test/screenshots-comments.ts:54-68`, `docs/design.md:660`, `docs/design.ko.md:660`, `docs/design.md:662`, `apps/desktop/test/screenshots.ts:12`, `apps/desktop/test/screenshot-command.test.ts:109`, `docs/design.md:573`
evidence: read `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/night-watch-dark-pull-request-comments.png`, `docs/design.md:660`, `docs/design.md:662`, and #1350's committed shot, written out by `git -C <root> show origin/fix/1350-a-new-failed-check-event-shows-an-earlier-refusal:agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/screenshots/night-watch-dark-pull-request-comments.png`; executed `git -C <root> diff origin/release/v0.10.1...origin/fix/1350-a-new-failed-check-event-shows-an-earlier-refusal -- apps/desktop/test/screenshots-comments.ts` (adds a wait for "Show output" on the failed check's row and keeps the scroll to that row), `git -C <root> merge-tree --write-tree --name-only HEAD origin/fix/1350-a-new-failed-check-event-shows-an-earlier-refusal` (exit 0, no conflict)
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is the show of the view `pull-request-comments`, `commentViews.show["pull-request-comments"]` in `apps/desktop/test/screenshots-comments.ts:54-68`, which `a6dfe39df` changed, and the unit round 1's finding 1 also named. The frame's `chosen` row at `frame/plan.md:40` has the new words shown through the scene's existing work items, and its `left to the build` row at `frame/plan.md:48` asks for a set that shows each view the change draws. The fix did not add a view for the button's sentence. It moved the scroll of an existing view from the failed check's row to the foot of the pull request section. The defect came from that choice. Round 1's paste-ready fix offered "a new view beside it", and the build took the other path.

What the shot shows now: the coverage bot's row, the buttons, the failed check's sentence and the button's sentence. The failed check's row with its ticked pick, and the rows of lee, kim and ana, stand above the shot's top edge. Three statements now differ from the shot:

- `docs/design.md:662` says "the view `pull-request-comments` draws the check's pick beside the comments". The shot draws neither the check's row nor its pick.
- `docs/design.md:660` says the view opens "with the comments' texts shown". Three of the four texts are out of the shot.
- `apps/desktop/test/screenshots-comments.ts:62` says the picks are clicked "so the shot holds both boxes ticked", and neither box is in the shot.

The view's own use is to show what other people wrote beside a failed check's pick (#71, #72, the file's header). The shot no longer serves that use, so it is not acceptable for it.

Work item #1350 of the same release commits shots of this view. Its change waits for "Show output" on the failed check's row, and its shot shows that row under the scroll this fix removed. The two branches merge without a conflict, so git shows nothing. Whichever merges second takes the shot again after its merge of the base, and #1350's view then scrolls past the row its shot was taken for.

```text
In apps/desktop/test/screenshots-comments.ts:
- type CommentsView = "pull-request-comments" | "pull-request-merges-over";
- Move the body of commentViews.show["pull-request-comments"] up to and
  including the click of the two picks into a function
  `async function showComments(): Promise<void>`, and the body of
  commentViews.leave["pull-request-comments"] into
  `async function leaveComments(): Promise<void>`.
- show["pull-request-comments"]: await showComments(); then, as at 91360a0bb,
    // The section is scrolled to the failed check's row, so the shot holds that row with its box over the people's rows.
    await app.evaluate(`document.querySelector("${CHECK_ROW}").scrollIntoView({ block: "start" })`);
- show["pull-request-merges-over"]: await showComments(); then the wait for
  MERGES_OVER and the scroll to `#pull-request-offer` with { block: "end" },
  as lines 64-67 hold them now.
- leave: { "pull-request-comments": leaveComments, "pull-request-merges-over": leaveComments }
- The header (lines 13-19) says the file draws two views: the first scrolled
  to the failed check's row, the second to the foot of the section, where the
  button's sentence ends with the request lee made.

apps/desktop/test/screenshots.ts:12: add "pull-request-merges-over" to VIEWS
  after "pull-request-comments", and name it in VIEWS' comment.
apps/desktop/test/screenshot-command.test.ts:109 and :193: add
  "night-watch-dark-pull-request-merges-over.png" and
  "night-watch-light-pull-request-merges-over.png" after the
  pull-request-comments names.
docs/design.md:573 and docs/design.ko.md, the list of views: add the view of
  the finished work item scrolled to the foot of its pull request section,
  with the button's sentence that names the request it merges over.
docs/design.md:660 and docs/design.ko.md:660: give back the sentence as it
  stood ("The view `pull-request-comments` opens that work item's view with
  the comments' texts shown."), and add: "The view
  `pull-request-merges-over` opens the same view scrolled to the foot of its
  pull request section, so the button's sentence stands in the shot, ending
  with the request for changes the press merges over."
The work item's screenshots/: commit the two pull-request-merges-over shots,
  and either take the pull-request-comments shots out or take them again at
  the scroll to the failed check's row. gaps.md:8 names the new files.
```

The view name `pull-request-merges-over` is a proposal, and no tree holds it yet.

```iadd
verdict: fixed 10662e00c
answer: The view pull-request-comments scrolls to the failed check's row again and its shots, retaken, show the check's row with its ticked pick, lee's and kim's rows (read both appearances). The button's sentence has a view of its own, pull-request-merges-over, which runs the same front (showComments) and scrolls to the foot of the pull request section; its two shots end "It merges over the changes lee requested." beside Merge (read both). Both views share one leave (leaveComments). The view is in VIEWS, in screenshot-command.test.ts (its two file names and the count, 510, which failed at 504 until I raised it in 2e8246d86 and then passed, 8 of 8, executed), in the view list of docs/design.md and docs/design.ko.md, and in the comment of screenshots.ts. docs/design.md:660 and its twin stand as they did and name the new view; docs/design.md:662 is true again, and the comment at screenshots-comments.ts:62 is true again. docs/design.ko.md:592 ends "내놓습니다." again. gaps.md names the new files. Still to settle for the orchestrator: #1350 changes the same view and its shots, so whichever merges second takes them again; the scroll to the failed check's row, which #1350's wait relies on, is as it was.
```

## Confirmations

```iadd
confirms: round-1#2
```
What holds: `docs/iadd.md:244` and `docs/iadd.ko.md:244` now open the hold's sentence with "A work item's pull request waits too while a review requests changes" ("작업의 PR은 리뷰 하나가 변경을 요청했고,"), and end the sentence of a colleague's request with "The release's merge reads no review." ("릴리스의 머지는 리뷰를 읽지 않습니다."). Executed: round 1's evidence command for the English phrase prints only round 1's own record; the Korean phrase prints `docs/iadd.ko.md:244` and `frame/design.md:122`, each inside the corrected sentence. The correction row of `frame/plan.md` *Judgments of the run* opens with the correction row's words, and the `to` cells of `frame/design.md` `## Rule changes` match the policy. Read: the release's close still reads no review (`apps/desktop/src/daemon/daemon-release-close.ts:292-310`).

What matched: the merge `3b9e3b970` kept both parents' text, executed. `git merge-tree --write-tree 91360a0bb 3edd47a68` differs from the merge commit's tree in `docs/iadd.md` and `docs/iadd.ko.md` alone, the two files git could not merge. Split by sentence, item 7 of each holds the branch's own change as the branch made it against the old base, and the base's "concluded neutral" ("중립으로 끝났거나") from #1383 as the base made it. The branch's other edits of the policy root stand at the merge (`docs/product.md`, `docs/product.ko.md`, `docs/design.md`, `docs/iadd.md` item 7's press sentence and its `check:` line, searched with `git grep -c -F`). The automatic merge of `apps/desktop/src/renderer/view/line.ts` joins `changesSays` with #1424's comment on neutral checks, and the two touch different functions.

What matched: whether the fixes do what round 1 asked, read. `230a08640` changes only the two policy lines. `a6dfe39df` changes test scaffolding, docs and the work item's shots, and no code under `apps/desktop/src`. The button's sentence "It merges over the changes lee requested." stands whole in the committed `pull-request-comments` shot, and the inbox shot draws the finished work item's line held under "Needs you". Finding 1 above names the view the fix left out.

What matched: whether what worked before still works, read. The crafter's run of the screenshot command exited 0 with 168 shots, by `<fix-1>/run2.txt`. The run asserts that the delegated merge's reads were made and that no `gh pr merge` was called (`apps/desktop/test/screenshots.test.ts:343-345`). The stand-in answers a review that requests changes on every reviews read, so the daemon of the scene never asks to merge. The new remote `mirror` is an empty bare repository, so `queuedHeads`' "no remote holds" still holds (`apps/desktop/test/screenshots-scene.ts:513`). A view that adds `origin` meets two remotes, and `pushTarget` then takes `origin` (`apps/desktop/src/daemon/github.ts:280-283`).

What matched: the inbox's wait for the finished line's row stands on the daemon's state and not on the clock, read. The stand-in gives the head as the worktree's `HEAD` (`apps/desktop/test/fixtures/sample-gh/gh:71`), so `startApp`'s wait for the pull request at the cleared commit passes only on the read after the branch moved. That read runs `mergeRead` before it stores the pull request (`apps/desktop/src/daemon/daemon-pull-request.ts:452`, `:469`). So `changesHold` is stored by the time the run leaves `startApp`, and the inbox's `app.until` waits for its words with the harness's bound.

What matched: the fix diff touches no seam of the code, read. Its changes stand in the stand-in for `gh`, the scene, the run's assertions, docs and the shots. No unit under `apps/desktop/src` changed, so no break is owed. The new assertions can fail: a reviews answer with no request would let the daemon call `gh pr merge`, which the run's assertion on `pr merge` catches.

What matched: the crafter's label is honest, read. Round 1's close says the run was not taken again after the last edits, and names what those edits touch. No record calls the suite passed. The broad gate is the orchestrator's.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The fix range does not change it, and the file still holds the pull request subject alone: the stage, the watch and the delegated merge, as its header states (809 lines, 806 at the merge base).

One subject: `apps/desktop/test/chain-pull-request.test.ts` The fix range does not change it, and the file still holds the cases of the pull request stage of a work item's chain alone (838 lines, 836 at the merge base).

The case candidate `unreached export apps/desktop/test/chain-run.ts:147 GH_CALLS` stands. No file imports this `GH_CALLS`; the one other export of that name is `apps/desktop/test/built-app.ts:46`, a different constant. `chain-run.ts` reads it for the types `GhKind` and `callKind`, its `export` stood at the merge base, and the fix range does not change it.

The scene's size, which the orchestrator asked the round to weigh. The delegation of the finished work item's merge is the smallest change that draws the line's row through the daemon's own path. The hold needs the person's stored choice of the merge, a routing that answers `Merge` `Owlery` at the branch's head, and a remote that `pushTarget` reads (`apps/desktop/src/daemon/daemon-pull-request.ts:553-557`). A view that set all three and took them back would change the route through the window, which commits and starts the chain again. A new work item would change the scene's count, which the frame's `chosen` row at `frame/plan.md:40` rejects. So the round opens no finding on the scene change itself. Its cost falls on other work items and stands in *Not judged*.

The Korean edition of the scene's paragraph now breaks a sentence: `docs/design.ko.md:592` ends "화면은 GitHub의 문장 없이 "Merge"를 내놓고." where the English edition ends "so the view offers "Merge" with no sentence of GitHub's." and `a6dfe39df` replaced "내놓습니다." with "내놓고.". The fix pass of finding 2 edits the same file and can restore it.

## Nits

| What differs | Location |
|---|---|
| The table says #1350 "none meets this work" and gives #1374's meeting as docs alone. Since `a6dfe39df`, #1350's branch changes `apps/desktop/test/screenshots-comments.ts` and commits shots of `pull-request-comments`, as this work does. `git merge-tree` with #1374's branch reports conflicts in `apps/desktop/test/screenshots-app.ts`, `screenshots-views.ts` and `screenshots.ts`. Git shows the conflicts at the merge, and finding 2's fix takes this work off #1350's view. | `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The order of this work against the release's other work items whose committed shots draw the scene. The finished work item's line now waits under "Needs you", so the sidebar's mark of that line, the inbox's groups and counts, and the finished work item's pull request section change in every shot that draws them. #1374's branch commits `pull-request-retry` and conflicts in three screenshot files. #1408's branch commits `finished`, `view`, `picked`, `cleared-again`, `lapsed` and `came-back-sheet` in Night watch and Register. #1350's branch commits `pull-request-comments`. Whichever of them merges after this work takes those shots again after its merge of the base. | `apps/desktop/test/screenshots-app.ts:204-207`, `:247`, `:393`; `apps/desktop/test/fixtures/sample-gh/gh:120-135`, `:159-163` | the orchestrator |
| Whether the line's second row should name the login first. "The merge waits for the changes lee requested" puts the login last, and the inbox at the scene's width cuts the row to "The merge waits for the …", so the shot draws the hold and not who holds it. The row of a person's writing leads with the login ("lee wrote on the pull request"). The words were left to the build (`frame/plan.md:45`), and *The voice of the window's words* sets no order. The round takes the cut itself as the inbox's own drawing, which every line's second row meets at that width. | `apps/desktop/src/renderer/view/line.ts#changesSays`, `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/night-watch-dark-inbox.png` | the orchestrator, or a person through a row of `frame/questions.md` |
| The typecheck at the target, which the spawn prompt reports exited 0. The round did not run it, since the typecheck belongs to the broad gate. | `apps/desktop` | the orchestrator |
| The broad gate, the suite labelled `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, in `<root>` | exit 0; named `apps/desktop/src/daemon/daemon-pull-request.ts` (809 lines, 806 at the merge base) and `apps/desktop/test/chain-pull-request.test.ts` (838, 836 at the merge base) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, in `<root>` | exit 0; one line, `unreached export apps/desktop/test/chain-run.ts:147 GH_CALLS` |
| `git -C <root> merge-tree --write-tree 91360a0bb 3edd47a68`, then `git -C <root> diff --stat <that tree> 3b9e3b970` | the trees differ in `docs/iadd.md` and `docs/iadd.ko.md` alone |
| `git -C <root> show <commit>:docs/iadd.md`, and the same of `docs/iadd.ko.md`, at `59a1f079e`, `91360a0bb`, `3edd47a68`, `3b9e3b970` and `825094b5b`, line 244 split by sentence into `<round-2>`, then `diff` of each pair | the merge's change against each parent is the other parent's change, sentence for sentence; `825094b5b` against the merge differs in round 1's finding 2 alone |
| `git -C <root> grep -n -F -o "It waits too while a review requests changes" -- docs agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes` | prints three lines of `trail/rounds/round-1.md` alone |
| `git -C <root> ls-files 'agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/*'` | four files: the dark and light `inbox` and `pull-request-comments` |
| `git -C <root> merge-tree --write-tree --name-only HEAD origin/fix/1374-stopped-pull-request-stage-restart` | exit 1; conflicts in `apps/desktop/test/screenshots-app.ts`, `screenshots-views.ts` and `screenshots.ts` |
| `git -C <root> merge-tree --write-tree --name-only HEAD origin/fix/1350-a-new-failed-check-event-shows-an-earlier-refusal` | exit 0; no conflict |
| `git -C <root> diff --name-only origin/release/v0.10.1...origin/<branch>` for the branches of #1350, #1374 and #1408 | #1350 commits `pull-request-comments` shots and changes `screenshots-comments.ts`; #1374 commits `pull-request-retry` shots and changes five screenshot files; #1408 commits shots of six views in Night watch and Register |
