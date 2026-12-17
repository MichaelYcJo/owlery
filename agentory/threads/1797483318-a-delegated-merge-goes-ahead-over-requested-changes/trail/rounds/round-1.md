# Review round 1: 1797483318-a-delegated-merge-goes-ahead-over-requested-changes

```iadd
target: 91360a0bb against origin/release/v0.10.1
```

This is the work item's first round, so no fact is carried from an earlier one. The round read issue #1359 through `gh issue view`, then `routing.md`, then the diff from the merge base `59a1f079e` to `91360a0bb` with the code the diff calls. It reached its answers to stage 1 before it opened the frame, the phase records, `gaps.md` and `changelog.md`. The branch's worktree is written `<root>` below. The round ran no code of the branch: every seam the diff touches has a break the phase records claim, and the round read each claim against the seam (see *Confirmations*). Its commands were read-only git commands and the two scripts the spawn prompt names, run in `<root>`.

## Findings

### 1. The pull request changes the line's second row and the "Merge" button's sentence, and carries no screenshot of either view

```iadd
severity: must
kind: unforeseen defect
location: `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots`, `apps/desktop/test/screenshots-comments.ts:44-57`, `apps/desktop/test/screenshots.ts:12`, `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/gaps.md:8`
evidence: executed `git -C <root> check-ignore -q agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/view.png` (exit 1, not ignored), `git -C <root> log --all --oneline --name-only -- '*/screenshots/*.png'` (lists the shots #1408's work item committed under its own `screenshots/`), `git -C <root> ls-files 'agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/*'` (no shot); read `docs/design.md:571-573`, `docs/design.md:584`, `apps/desktop/test/screenshots-comments.ts:44-57`, `apps/desktop/test/fixtures/sample-gh/gh:130`, `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/trail/phases/phase-2.md:16`, `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/frame/plan.md:40`, `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/frame/plan.md:48`
```

Why it matters: `docs/design.md` *A pull request that changes the window carries its screenshots* says that such a pull request "carries a screenshot of each view it changed", and that the files are committed in the work item's folder `screenshots/` (`docs/design.md:584`). Its review reads each word against *The voice of the window's words*. This change draws two new texts. The line's second row says "The merge waits for the changes dana requested", from `changesSays` in `apps/desktop/src/renderer/view/line.ts`. The button's sentence ends with "It merges over the changes dana requested.", from `mergesOverSays` in `apps/desktop/src/renderer/view/merge-pull-request.ts`. The work item commits no shot, so the pull request's reader and the inspector see neither text drawn.

Phase 2 claimed "The screenshots are not committed (the folder is ignored)". `git check-ignore` exits 1 for a file under the work item's `screenshots/`, so the folder is not ignored. Work item #1408 of the same release committed its shots there.

The button's text can be drawn without a new work item. The stand-in `apps/desktop/test/fixtures/sample-gh/gh:130` answers the comments read of the finished work item with lee's review in the state `CHANGES_REQUESTED`. The view `pull-request-comments` (`apps/desktop/test/screenshots-comments.ts:44-57`) stores that event, and phase 2 found the button under it, below the fold. So the button's sentence there should already end with "It merges over the changes lee requested.". The view scrolls to the failed check's row, so the shot leaves the button out. The frame's `chosen` row at `frame/plan.md:40` says to show the new words through the work items the scene already holds, and this view is one of them. The `left to the build` row at `frame/plan.md:48` asks for a set of shots "that shows each view the change draws".

The line's row needs a stored `changesHold` that the watch keeps. The watch drops `changesHold` at each read and sets it again only where the delegated merge's reads hold the merge, and no work item of the scene delegates its merge. The `chosen` row at `frame/plan.md:40` accepts that "A view the scene cannot reach without a new work item goes without a shot". The policy outranks that row, so the finding stands on the policy.

The fix, in sentences, since its names depend on the scene:

```text
1. Button's sentence: in apps/desktop/test/screenshots-comments.ts, have the
   view "pull-request-comments" (or a new view beside it, added to VIEWS at
   apps/desktop/test/screenshots.ts:12 and to the list of views in
   docs/design.md:573 and docs/design.ko.md) bring #pull-request-offer into
   sight once the comment events are stored. Its sentence should then end with
   "It merges over the changes lee requested.". Take the shot in Night watch's
   dark and light appearances, and commit it under
   agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/.
2. Line's row: give one work item the scene already holds a routing with
   "Merge | Owlery" and the person's choice of the merge, and have
   fixtures/sample-gh/gh answer the merge's reads (rules, runs, compare, and
   the reviews read keyed by "query MergeReviews(") with a review in the state
   CHANGES_REQUESTED. The inbox shot then draws "The merge waits for the
   changes ... requested" on that line. This changes no count of the scene.
   Where no existing work item can take it, adding one changes the count
   sentence of docs/design.md, which #1374 also changes (frame/plan.md
   *Overlap with the release*); the orchestrator orders the two.
3. gaps.md:8 then says which of the two texts the committed shots show, and
   keeps the run on the real path with a second login for a person.
```

```iadd
verdict: fixed a6dfe39df
answer: Committed night-watch-dark and night-watch-light shots of two views under the work item's screenshots folder. The view pull-request-comments, now scrolled to the foot of its pull request section, draws the button's sentence ending "It merges over the changes lee requested." beside "Merge" (read both appearances). The view inbox draws the finished work item's line, which now waits in "Needs you" with the second row "The merge waits for the ..." cut at the window's width by "Likely over budget" and "7 new"; the whole text "The merge waits for the changes lee requested" is asserted from the page by the run's wait and drawn whole nowhere, which the gaps row says. No work item was added, so the scene's count sentence does not change. The scene change that reaches the row is the finished work item's own: its routing answers Merge Owlery (commitClearedAfterAFix takes an optional route), its stored route is the merge, the scene repository holds a bare remote named mirror, and the stand-in for gh answers the default branch trunk, the rules, the runs, the comparison and the reviews with lee's request for changes. So the finished work item's line, the summary's counts of the groups and every view that draws the line differ from the shots committed earlier, and the line of view pull-request-comments no longer scrolls to the failed check's row, so the lee, kim and ana rows stand above the shot's fold. The run at HEAD before the shots, with OWLERY_BACKGROUND=1, exited 0 in 222 s for 168 shots; the run before it failed at the inbox wait on the line's old word "Cleared", which the wait now names as FINISHED_SAYS. Not run again after the last edits, which touch comments, docs, gaps and the changelog alone. The shots cover Night watch only, since the change draws words and no form that another theme draws differently, which is a judgment no run took.
```

### 2. The policy's new sentence reads as a hold of the release's merge too, which the release's close does not make

```iadd
severity: should
kind: unforeseen defect
location: `docs/iadd.md:244`, `docs/iadd.ko.md:244`
evidence: executed `git -C <root> grep -n -F -o "It waits too while a review requests changes" -- docs agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes` (prints `docs/iadd.md:244` and `frame/design.md:107`), `git -C <root> grep -n -F -o "같은 로그인이 뒤에 남긴 리뷰가 승인하지 않았고, 누구도 GitHub에서 그 요청을 기각하지 않은 동안에도 기다립니다" -- docs agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes` (prints `docs/iadd.ko.md:244` and `frame/design.md:122`); read `apps/desktop/src/daemon/release-close.ts:202-216`, `docs/architecture.md:507`
```

Why it matters: in `docs/iadd.md` *What holds for every workflow* item 7, the sentences before the new one cover both of Owlery's merges. One is "Its one merge into a branch the person merges is a release's pull request into the default branch". The next is "A pull request whose head lacks the base's tip waits". That holds for the release's merge too, since `closeMergeOwed` holds on the base's tip (`apps/desktop/src/daemon/release-close.ts:214`). The change adds "It waits too while a review requests changes that no later review of the same login approves ...". Its subject is "a pull request", so a person who gave Owlery a release's merge in "Open a release" reads that a colleague's request for changes holds that merge too. `closeMergeOwed` (`release-close.ts:202-216`) reads no review, and `frame/design.md` *Scope* "Out" leaves the release's merge out. The Korean edition has the same order of sentences. A person who relies on the sentence lets a release merge over a request for changes they believed would hold it.

The search on the sentence's words is a sample, since another statement in other words escapes it. It printed the two policy lines and the frame's `to` at `frame/design.md:107` and `:122`. The fix pass changes the policy lines. The frame's two `to` cells then differ from the tree, and a correction row of the orchestrator's corrects them.

```text
docs/iadd.md:244, in place of "It waits too while a review requests changes":
  A work item's pull request waits too while a review requests changes
and, after "A colleague's request for changes is the one hold a person does
not want a merge they delegated earlier to override.", add:
  The release's merge reads no review.

docs/iadd.ko.md:244, in place of "리뷰 하나가 변경을 요청했고,":
  작업의 PR은 리뷰 하나가 변경을 요청했고,
and, after "동료의 변경 요청은 사람이 앞서 맡긴 머지가 넘어서지 않기를 바라는 단 하나의 멈춤입니다.", add:
  릴리스의 머지는 리뷰를 읽지 않습니다.
```

```iadd
verdict: fixed 230a08640
answer: docs/iadd.md and docs/iadd.ko.md item 7 now read "A work item's pull request waits too while a review requests changes" ("작업의 PR은 리뷰 하나가 변경을 요청했고,") and end the colleague's-request sentence with "The release's merge reads no review." ("릴리스의 머지는 리뷰를 읽지 않습니다."), as the corrected to: lines of frame/design.md give. node scripts/documents-check.mjs exited 0. The evidence command run again at HEAD prints nothing for the English phrase, and for the Korean phrase prints docs/iadd.ko.md:244 and frame/design.md:122, where it stands inside the corrected sentence. The other statements of the rule across the docs (a git grep of request for changes in docs) name the work item's line, its button and the scene, none the release's merge; that list is a sample of one search.
```

## Confirmations

What matched: whether the change does what the issue asks, read. `mergeOwed` holds the merge with the read's authors where a request stands (`apps/desktop/src/daemon/chain/pull-request.ts:151`). `readMergeReviews` reads every page in the merge's turn (`apps/desktop/src/daemon/merge-reviews.ts:89-115`, `apps/desktop/src/daemon/daemon-pull-request.ts:600-605`). `changesRequested` releases a login's request at its later approval and leaves out a dismissed review (`apps/desktop/src/shared/changes-requested.ts:37-48`). The hold is no `mergeAsks` entry, which only a call of `gh pr merge` sets, so the watch's next read after an approval reads the reviews again (`daemon-pull-request.ts:575-589`). The line's row 15 says the hold (`apps/desktop/src/shared/line-state.ts:180`, `apps/desktop/src/renderer/view/line.ts:352-353`). The press reads no review and stays pressable, and its sentence names the requests the stored events give (`apps/desktop/src/renderer/view/merge-pull-request.ts:88-89`). The cases `apps/desktop/test/watch-merge.test.ts` "holds the merge while a review requests changes ..." and "merges at a person's press of Merge ..." show the hold, its release by an approval and the press.

What matched: whether what worked before still works, read. The other holds of `mergeOwed` keep their order after the new one, and `pull-request-owed.test.ts` holds that order. `MergeReads` keeps its three reads for `closeMergeOwed`, and `WatchMergeReads` adds the reviews for the watch alone (`chain/pull-request.ts:48-58`). A store of an earlier build holds no `changesHold`, which `isPullRequest` and `pullRequestOf` read as absent (`apps/desktop/src/daemon/github.ts:776`, `:786-787`). `LINE_WHY` in `apps/desktop/src/daemon/last-look.ts:102` keeps a look that holds the new row. The renumbered row citations in `came-back.ts`, `notifications.ts`, `summary.ts` and `line-state.ts` match the new list. `notifications.ts#BRANCH_ROWS` leaves `changes` out, as it leaves `wrote` out, so no "Finished" is told for a held merge.

What matched: whether the tests protect the change, read. The seams the diff touches are the call of `readMergeReviews` in `mergeReads`, the store and the drop of `changesHold` in `mergeRead` and `readPullRequest`, the press's drop in `daemon-merge-pull-request.ts:163`, the store's copy and check in `github.ts`, the line's rule and words, the button's source of events, `LINE_WHY`, and the stand-ins' key of the reviews read. `trail/phases/phase-1.md` and `phase-2.md` claim a break of each, red under the test file of the module on the other side. In each claim the replaced text is the seam, and the tests command runs that file, so the round ran no break again.

What matched: the crafters' labels are honest. Neither phase record calls the suite passed. They report the sets `tests-reading.mjs` printed. Phase 2's set had five files fail once, and the record names each failure and the run that passed them alone. The broad gate is the orchestrator's.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The change grew it by three lines of wiring, the reviews read beside the other reads of `mergeReads`, and the file still holds the pull request subject alone: the stage, the watch and the delegated merge, as its header states.

One subject: `apps/desktop/test/chain-pull-request.test.ts` The change grew it by two lines in one existing case, and the file still holds the cases of the pull request stage of a work item's chain alone, under its one `describe`.

The case candidate `unreached export apps/desktop/test/chain-run.ts:147 GH_CALLS` stands. No file imports `GH_CALLS`, and `chain-run.ts` itself reads it for the types of `GhKind` and `callKind`. Its `export` stood at the merge base, and the change added the member `reviews`, which `callKind` returns.

## Nits

| What differs | Location |
|---|---|
| S14 names "a `daemon` case of the press with the stored event". The press case of `apps/desktop/test/watch-merge.test.ts` stores the watch's hold (`changesHold`) and no review event. The press reads neither, so the case holds the promise either way. | `agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/frame/design.md:83` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The branch has not merged its base. `origin/release/v0.10.1` holds #1421, #1424 and #1427 since `59a1f079e`, and `git merge-tree` reports a conflict in item 7 of `docs/iadd.md` and `docs/iadd.ko.md`, the paragraph finding 2 also changes. The round reviewed the branch against the merge base alone. | `docs/iadd.md:244`, `docs/iadd.ko.md:244` | the orchestrator, by the merge of the base and the round `skills/code-review/merge-round.md` gives it |
| The broad gate, the suite labelled `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, in `<root>` | exit 0; named `apps/desktop/src/daemon/daemon-pull-request.ts` (809 lines, 806 at the merge base) and `apps/desktop/test/chain-pull-request.test.ts` (838, 836 at the merge base) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, in `<root>` | exit 0; one line, `unreached export apps/desktop/test/chain-run.ts:147 GH_CALLS` |
| `git -C <root> check-ignore -q agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/screenshots/view.png` | exit 1: the path is not ignored |
| `git -C <root> log --all --oneline --name-only -- '*/screenshots/*.png'` | lists shots committed under `agentory/threads/1797483330-the-inspection-sheet-scrolls-sideways-at-least-width/screenshots/` |
| `git -C <root> ls-files 'agentory/threads/1797483318-a-delegated-merge-goes-ahead-over-requested-changes/*'` | no path under the work item's `screenshots/` |
| `git -C <root> merge-tree --write-tree --name-only HEAD origin/release/v0.10.1` | exit 1; conflicts in `docs/iadd.md` and `docs/iadd.ko.md` |
