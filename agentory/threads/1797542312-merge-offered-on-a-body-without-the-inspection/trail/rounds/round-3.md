# Review round 3: 1797542312-merge-offered-on-a-body-without-the-inspection

```iadd
target: fe5ea36a6, fixes 4035dcbf9..fe5ea36a6
```

This round checks the range after round 2's target. The range holds two merges of the base. The first, 816227df4, has `a0b3d1d42` as its second parent and met a conflict in `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`. The second, 595186e60, has `b21328f30` as its second parent and met no conflict. The branch's own commits in the range are 45a51aaed, 278872168, 5d38de815, a44262c69, ff8587069 and fe5ea36a6, and each changes only the work item's records. So the one code this round reviews is the first merge's resolution, read with `git show --remerge-diff 816227df4`. The round held this work's diff and its records against the tree as merged, and did not review the base's own text.

Round 2 opened no finding, so no close is owed a `confirms:`, `regression:` or `reopens:` line.

Carried from rounds 1 and 2 without checking again: where the adoption (`adopt`), the watch's rewrite (`followHead`) and the delegated merge (`mergeRead`) live in `apps/desktop/src/daemon/daemon-pull-request.ts`, and what `daemon-reads.ts#ReadsSubject.scheduleCommitRead` does while no window is connected. This round reached every verdict below itself, at the target.

The merge's resolution keeps both sides. This work's hold `if (pullRequest.head !== given.pushed) return held(bodyUnwrittenSays);` stands right after the hold on an inspection not cleared, and the base's line for a check that still runs follows it with #1420's new sentence (`chain/pull-request.ts:148-150`). #1420's change of `mergeOwed` (9998a799b) rewrote that sentence and added no hold, so the order of the holds is the order before the merge. That is the order H2 of `frame/design.md` *Data & interfaces* states: after the hold on an inspection not cleared, and before the holds on the checks. The row of #1420 in `frame/plan.md` *Overlap with the release* asks the later merge to keep both holds in that order, and it does. #1420's frame names no order between its sentence and a hold on the body. The resolution's discarded side, this branch's copy of the old sentence ("Owlery merges once every check has passed"), stands nowhere in `apps/desktop/src` (`git grep -n -e 'every check has passed' -- apps/desktop/src docs` printed only the route's hint in `renderer/view/route.ts:48`, which neither merge changed).

The two merges left the rest of this work's code as it was. #1441's change of `daemon-pull-request.ts` (in a0b3d1d42) renames the key of a failed check's output in `judgeFailures`, `settleFailures` and the output reads, and touches neither `adopt`, `followHead` nor `mergeRead`. Of the files this work changes, the second merge changed only `docs/aicd.md` and `docs/aicd.ko.md`, in the records root's marker and the list of closing records, and not item 7 of *What holds for every workflow* (`git diff --stat 816227df4 595186e60` over the paths `git diff --name-only origin/release/v0.10.2...HEAD -- apps docs` lists).

Round 2's open question on the next merge is answered by reading. #1444 makes a call of the stand-in for `gh` take the answer that stands when the stand-in counts the call. The helper `adoptedAfterTheWindowLeft` (`apps/desktop/test/chain-pull-request.test.ts:555-583`) counts the calls and then sets the look's `list` answer. A list counted in between takes the earlier answer, which lists no pull request. The first case then reads the calls from the adoption's `pr view` on (`chain-pull-request.test.ts:590-591`), and the second counts `pr view` calls (`:597`). So a list counted early adds a call that neither case reads. The gate record the orchestrator holds uncommitted in the worktree says the test files for the change passed at ff8587069. This round did not run them, since that question is the build's and the broad run's.

## Findings

## Confirmations

What matched: whether the change still does what the issue asks after the merges. It does. The adoption still stores `pushed` as `""` and calls `followHead` before the merge (`daemon-pull-request.ts:672-673`). `mergeOwed` still holds the delegated merge with H2's sentence at a head that is not the stored `pushed` (`chain/pull-request.ts:149`). Read.

What matched: whether what worked before still works. The resolution keeps #1420's sentence for a check that still runs, which `test/pull-request-owed.test.ts` pins in two cases. It also keeps this work's hold in front of that sentence. Neither merge touched the adoption, the watch's rewrite or the delegated merge. Read.

What matched: whether the tests protect the resolution. The seam the resolution touches is the order of H2's hold and the hold on a check that still runs. Break A of `## Probes` put the second before the first, and the case "holds the merge with the sentence that says Owlery has not written the inspection into the body ..." of `test/pull-request-owed.test.ts` failed while every other case of the file passed. Executed.

What matched: the fix range adds or changes no case. The cases the merges brought in are the base's. So no case of this range drives a window or a process it does not own, and `skills/code-review/when-a-case-acts.md` was not opened. Read.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no new or changed case is a candidate to remove or merge. Executed.

What matched: the suite label. `gaps.md` `## Not verified` names the orchestrator for the broad gate and for the built-app run over fix pass 1's change of `followHead`. Read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the one subject of a work item's pull request: the stage that sends it, the watch, the adoption and the delegated merge. The merges added to it only #1441's key of a failed check's output, inside the watch's reads.

One subject: `apps/desktop/test/chain-pull-request.test.ts` still holds the cases of a chain's pull request stage and the merge that follows it. Neither merge changed it. At 984 lines it stands 16 under the limit of 1000 that `scripts/file-sizes.mjs` sets.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds the cases of the daemon's watch of an open pull request and its look for one a work item does not store. The command names it now because #1441's cases came in with the first merge. This work added one case of the adoption's short wait and changed two cases' wait and assertion of `pushed`, all on that subject.

## Nits

| What differs | Location |
|---|---|
| The "no" edge of the decision "Is the inspection cleared at GitHub's head, which is the branch's head?" leads to a node that says the view's offer is what it was for that head: refused for a lapsed inspection or none, offered on a hotfix branch. That holds where no inspection is cleared at the branch's head. Where the inspection is cleared at the branch's head and GitHub's head is another commit, the same edge applies. In that case `mergeOffer` refuses "Merge" with `bodyStaleSays`, because GitHub's head is not the stored `pushed` of `""` (`apps/desktop/src/shared/merge-offer.ts:87-89`). Before this work the same pull request was offered "Merge". | `agentory/threads/1797542312-merge-offered-on-a-body-without-the-inspection/user-flow.md:8` |
| The "no" edge from "Did the rewrite go?" names three causes and leads through the failed node to a retry "once the rest wait has passed since it failed". Only a refusal by `gh` marks the head for the rest wait (`daemon-pull-request.ts:517`). A branch that lists no open pull request or two (`pull-request-send.ts:160`) and a worktree with no directory of the work item (`pull-request-watch.ts:104-105`) set no mark, so the rewrite is tried again at the next read, after the short wait. `frame/design.md`'s scenario *The rewrite fails or cannot go* gives the rest wait to a refused rewrite alone. | `agentory/threads/1797542312-merge-offered-on-a-body-without-the-inspection/user-flow.md:14`, `:33` |
| The first item of `## Not done` says `user-flow.md` is not written and the orchestrator resumes the builder for it. At the target it is written (5d38de815). | `agentory/threads/1797542312-merge-offered-on-a-body-without-the-inspection/gaps.md` *Not done* |
| The two closed rows of the runs on the real path say the app was built at 816227df4, whose code "equals HEAD's before the later merges of the release branch, which touch none of the paths below". No paths follow. Also, the second merge did change code the run reached. It changed `inspection-sheet-records.ts`, which `pull-request-send.ts#clearedBody` calls through `backRecords` to compose the sheet's section of the body. It also changed the closing-record reading in `chain/record-names.ts`, `chain/step.ts` and `commit-reads.ts`. Those changes widen the closing records to `pr.md` and each `pr.<lang>.md`, and the records root's marker to the AICD line. The probe's records held neither, so the run's result stands at the target, and no reader acting on the rows would act wrongly. | `agentory/threads/1797542312-merge-offered-on-a-body-without-the-inspection/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The open rows of the built-app run over fix pass 1's change of `followHead` and of the broad gate. The gate record in the worktree is uncommitted at the target, so this round reads no run of it. | `agentory/threads/1797542312-merge-offered-on-a-body-without-the-inspection/gaps.md` `## Not verified` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff 816227df4` | One conflict, in `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`. The resolution keeps the line `if (pullRequest.head !== given.pushed) return held(bodyUnwrittenSays);` and the base's line for a pending check, in that order, and drops this branch's copy of the pending check's old sentence. |
| `git diff --stat 816227df4 595186e60` over the paths `git diff --name-only origin/release/v0.10.2...HEAD -- apps docs` lists | `docs/aicd.ko.md` and `docs/aicd.md`, 5 lines each, none in item 7. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, from the repository's top | Named `apps/desktop/src/daemon/daemon-pull-request.ts` (849 lines, 835 at the merge base), `apps/desktop/test/chain-pull-request.test.ts` (984, 899) and `apps/desktop/test/daemon-pull-request.test.ts` (829, 817). Exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, from the repository's top | Printed no line, exit 0. |
| Break A: in `apps/desktop/src/daemon/chain/pull-request.ts`, the line `if (pullRequest.head !== given.pushed) return held(bodyUnwrittenSays);` moved below the line for a pending check, then `node scripts/test-in-electron.mjs test/pull-request-owed.test.ts` in `apps/desktop`, restored after, `git status --porcelain` showing no tracked change after | Exit 1. "holds the merge with the sentence that says Owlery has not written the inspection into the body ... (#1463, H2)" failed at `expected { owed: false, …(1) } to deeply equal { owed: false, …(1) }`. Every other case of the file passed. |
