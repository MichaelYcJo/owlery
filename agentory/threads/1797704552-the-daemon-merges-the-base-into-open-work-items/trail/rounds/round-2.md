# Review round 2: 1797704552-the-daemon-merges-the-base-into-open-work-items

```aicd
target: a1d1eabe2, fixes 1bf94a329..a1d1eabe2
```

This is a verifying round. Its range holds the fix of round 1's one finding, `9be112da1`, which changed `frame/plan.md` and `routing.md` alone, its close `ab72963df`, and the merge `a1d1eabe2` of `origin/release/v0.13.0`, which brought #918 (#1652) in. Following `skills/code-review/merge-round.md`, the code this round reviews is what the merge's resolution changed, read with `git show --remerge-diff a1d1eabe2`, held against the merged tree. #918's own text is not reviewed here. The branch's own commits in the range change records alone. `<scratch>` below is this round's scratch directory, and `<scratch>/clone` is a `git clone --no-local` of the branch at the target, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in.

Carried from round 1 and not re-established: the coordinates of the seams that phase 3 and round 1 broke in `daemon-pull-request.ts#mergeRead` (the three calls of `BringUpSubject.onRead`) and in `daemon-chain-start.ts`. The merge left those lines as they were: `git diff origin/release/v0.13.0 HEAD -- apps/desktop/src/daemon/daemon-pull-request.ts` shows this work's own lines and nothing else. Every verdict below was reached at the target.

## Findings

This round opens no finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the first row of `frame/plan.md` *Judgments of the run* (line 81) now opens with `Which frame statement this corrects:` and names the *Overlap with the release* row of #918. That row (line 63) reads `#918` in its `Merges first` cell, and its grounds were rewritten in place. `routing.md:23` reads "**Order:** After #918". The merged tree agrees: #918 merged into the base first, and this branch took it by the merge `a1d1eabe2`. Executed `git grep -n -i -e "before #918" -e "after #918" -e "#918 merges" -e "Merges first"` over the work item's records outside `trail/`. It printed only these three lines, so no other statement of the old order stands in a record a later step acts on. The search is a sample under contract rules 12 and 19, since a statement in other words escapes it, and this round read `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `routing.md` whole and found none.

What matched: whether the change does what the issue asks. The fix range adds no code of this work. The merge leaves this work's diff of `daemon-pull-request.ts` against the base as it was, and the bring-up's cases pass on the merged tree (`## Probes`). The issue's three *Done when* items, as the owner's comment narrows them, are held as round 1 read them. Executed `gh issue view 683` and `gh issue view 683 --comments`.

What matched: whether what worked before still works, after the merge. The merged body of `mergeRead` keeps both works' order (`apps/desktop/src/daemon/daemon-pull-request.ts:646-657`). After `mergeOwed` answers in the turn, `onRead(item.id, found)` runs first. Then a hold on the base's tip returns through `this.bringUp.onTip` (line 650). Then every other answer that owes no merge returns (line 651). Only then does #918's `readBaseAgain` run (line 653), followed by the read of the head again and the `if (!base.stands)` hold. So a read held on the tip asks GitHub no read of the base, and the bring-up merges the base the person chose. The read of the head again is unchanged. A read that finds the holder's checks passed frees its turn at `onRead` before #918's read. Where that read then finds the base moved and merges nothing, the turn stays free, which is H4's "a read of the watch finds its checks `passed` and ends without its merge". The resolution of each conflicted file holds both sides, as round 1 foresaw:

- The docstring of `mergeRead` (lines 577-607) has this work's sentences on `onTip` and `onRead`, then #918's read of the base again, its head read again and its hold where the base moved.
- The head comment of `apps/desktop/test/watch-merge.test.ts` names both #683 H2's fourth case and the base read again. `baseAgain` (line 219) and this work's `lacks` (line 221), which appends `localBaseSays(BASE)`, both stand. The cases of #918 that wait on `lacks(...)` pass with the merged helper, since the world's base is a branch of the clone.
- `docs/aicd.md` *What holds for every workflow* item 7 and its Korean edition hold this work's sentence, then #918's sentence that opens "Before it asks GitHub to merge a work item's pull request", and in the Korean edition "Owlery는 작업의 PR을 GitHub에 머지해 달라고 요청하기 전에". In both, the paragraph's `check:` line keeps #918's `apps/desktop/test/base-again.test.ts`.

The `to` of each operation of `frame/design.md` `## Rule changes` stands in the merged documents as written. Executed `git show --remerge-diff a1d1eabe2` and `git diff origin/release/v0.13.0 HEAD -- apps/desktop/src/daemon/daemon-pull-request.ts`, and the runs of `## Probes`.

What matched: whether the tests protect the change, with the seams the fix range touches broken. The fix range touches one seam: the order in `mergeRead` between this work's return through `onTip` and #918's `readBaseAgain`, which the merge composed. This round broke it twice in `<scratch>/clone` (`## Probes`). Placing the base read before every early return failed two of #918's cases in `watch-merge.test.ts`. Placing it before the tip's return alone failed no case. Under that second break, a read held on the tip makes one more `gh pr view --json baseRefName` call, and its result is unread, so neither its hold nor its sentence changes. No case at either side's tip pinned that call's absence, so the merge removed, moved or narrowed no behaviour a case held, and the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* that names seams owes no case. That gap stands at `apps/desktop/test/watch-merge.test.ts` and `apps/desktop/test/daemon-bring-up.test.ts`, in no case of either.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's read of a pull request and its merge: the lines the base gained there are #918's read of the base before that merge, and this work's lines only call the bring-up, whose logic stands in `daemon-bring-up.ts` and `base-bring-up.ts`.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the chain's run alone: the fix range does not change it, and this work's five lines carry the named base to the first step's act and drop it after that step.

The case at `apps/desktop/test/base-bring-up.test.ts:66` stands. `case-candidates.mjs` pairs it by its one-assertion shape with cases of other subjects, and it is the one case that pins the text of `behindSays`, since the daemon's cases build their expectation from that function.

The cases at `apps/desktop/test/daemon-bring-up.test.ts:579` and `:590` stand as two. The first sets the holder's check failed (`failing-1`), which the watch's read holds before the turn and passes to `onRead` there. The second sets a workflow run of the head in progress (`running-1`), so the checks read passed and the merge is held in the turn, where the other call of `onRead` runs. Each holds a different call of `onRead`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target, after the merge of the base. The second row of `gaps.md` `## Not verified` hands it to the orchestrator labelled `unverified`, and that label is honest: this round ran four test files of the merge and the documents' test, and no suite. | `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` at `<root>` | exit 0; named `daemon-chain-run.ts`, 930 lines against 925 at the merge base, and `daemon-pull-request.ts`, 915 against 889, each judged under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` at `<root>` | exit 0; two `paired` lines, judged under `## Confirmations` |
| `node scripts/documents-check.mjs` in `<scratch>/clone` | exit 0; "The documents' leg passed: 8 documents, each with its Korean twin." |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts test/daemon-bring-up.test.ts test/base-again.test.ts test/merge-reviews.test.ts test/records-place-workflow-text.test.ts` in `<scratch>/clone/apps/desktop`, the files the merge's resolution touches and the reader of `docs/aicd.md` and its edition that `node apps/desktop/scripts/tests-reading.mjs` prints | exit 0; 5 files, 57 cases passed |
| Break: in `<scratch>/clone`, `daemon-pull-request.ts#mergeRead`'s `readBaseAgain` moved above both early returns after `mergeOwed` in the turn; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts test/daemon-bring-up.test.ts test/base-again.test.ts` | exit 1; two cases of `watch-merge.test.ts` failed, the one that opens "refuses a person's press of Merge, with the sentence that names both bases" and the one that opens "stores the pull request merged with no request for changes where the press's read after the merge fails", and 40 passed; restored |
| Break: the same `readBaseAgain` moved above the return through `onTip` alone, every other answer that owes no merge still returning before it; the same command | exit 0; 42 cases passed, none failed; restored, and `git -C <scratch>/clone status --porcelain` printed nothing |
