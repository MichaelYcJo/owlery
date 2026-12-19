# Review round 3: 1797704553-the-daemon-merges-a-cleared-pull-request

```aicd
target: 77e577fcf, fixes 7b64febed..77e577fcf
```

This is the verifying round that the merge of the base owes. The range `7b64febed..77e577fcf` holds four commits of the branch's own and the merge `77e577fcf`, which brought in `origin/release/v0.13.0` at `98f2ac2ef`. The branch's own commits, `f5222c82e`, `7494c9915`, `5c54ef38c` and `295f6ee76`, change only the work item's records. The merge's resolution changes `docs/aicd.md` and `docs/aicd.ko.md`, item 7 of *What holds for every workflow*. This round reviews that resolution and those records against the merged tree. It reviews none of the text the merge brought in from the base: #239's release settle (`98550336b`), the settle of release 0.12.0 (`750b0f5fa`) and the version move (`98f2ac2ef`). It reads that text only where this work's units or records meet it. #1639's closing-memo check (`3ae66377c`) is not new to the branch. It is the commit the branch was cut from, and the merge base of this merge, so rounds 1 and 2 already reviewed the work against it.

From round 2 this round carried where to look: the watch's merge read in `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.mergeRead`, the press in `apps/desktop/src/daemon/daemon-merge-pull-request.ts#MergePullRequestSubject.press`, and the read in `apps/desktop/src/daemon/base-again.ts`. It carried no verdict. This round re-derived that the range changes none of those files (`## Probes`), so no unit of this work's code changed since round 2's target.

## Findings

This round opens no finding.

## Confirmations

What matched: whether the resolution keeps what the issue asks, for the part this work takes. The resolved item 7 still holds #918's three sentences: the base read again as the last read of GitHub before a merge of a work item's pull request, the release close that reads no base again, and the press's read in its turn of the base. Its `check:` line still names `apps/desktop/test/base-again.test.ts` (`docs/aicd.md:247-248`, `docs/aicd.ko.md:247-248`). The code those sentences describe is unchanged by the range. Each `to` of `frame/design.md` `## Rule changes` stands once in its file at the target, and each `from` stands once at `origin/release/v0.13.0` (executed, `## Probes`).

What matched: whether what worked before still works. The resolution keeps each side's text whole. Split into sentences, the resolved item 7 is #918's side with #239's two English sentences, or three Korean sentences, added after the release's pull request, and nothing else. It is also #239's side with #918's three English sentences, or five Korean sentences, added, and nothing else. The resolved `check:` line is #918's line, and #239's side left that line as the merge base had it. Outside item 7 and its `check:` line, each document at the target is #239's side line for line (executed, `## Probes`). The two sides' sentences do not contradict each other. #239's settle pull request declares no work item, and "the person merges it". #918's read is owed only before a merge that Owlery asks of a work item's pull request, or at a person's press in a work item's view. So no sentence asks a read of the settle's pull request.

What matched: whether the merged base's code meets this work's code. #239's code does not call the watch's merge read, the press, `readBaseAgain`, `gh pr merge` or a turn of `merge-turns.ts`. Its diff names `MergeTurns` only on a context line of an import that `daemon-release-close.ts` already held (executed, `## Probes`). `apps/desktop/src/daemon/daemon-release-close.ts` holds no call of `readBaseAgain` at the target. So the policy sentence that the close of a release does not read the release's pull request's base again still holds. The merge changed two files that this work's units import or edit. In `apps/desktop/src/daemon/github.ts`, `pushBranch` now calls `pushCommit` and then `writeUpstream`, in the order its single body had. This work calls neither function, and it calls `ghCall` and `mergePullRequest`, which the merge left as they were. In `apps/desktop/src/shared/protocol.ts`, the merge added `settlesReleases` to `setRepository`, and the press's comment that this work rewrote is unchanged (`protocol.ts:169`). In `apps/desktop/test/daemon-release-settle.test.ts`, #239's stand-in `gh` answers `pr view` with `baseRefName` `main` (`daemon-release-settle.test.ts:117`). That base is the default branch, so the watch owes no merge there, and it never reaches the read this work adds after `mergeOwed` (`daemon-pull-request.ts:624-627`) (read). This work's daemon cases (`watch-merge.test.ts`, `daemon-merge-pull-request.test.ts`, `chain-pull-request.test.ts`) do not use the shape `PLAIN` that the merge changed in `apps/desktop/test/daemon-run.ts`, and they do not name `settlesReleases` (executed, `grep`).

What matched: whether the tests protect the change, inside the range. The resolution changes only documents. The code that the merge brought in touches no seam of this work's units, so the range owes no break. The `check:` lines that pin item 7 still name `base-again.test.ts` and `watch-merge.test.ts`.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The range does not change the file, which stays at 889 lines. It still holds the watch's pull request subject, and the read of the base and its judgment stand in `base-again.ts`.

Case stands: `apps/desktop/test/base-again.test.ts:51` with `apps/desktop/test/base-tip.test.ts:49`, printed `paired` by `case-candidates.mjs` on their titles. Each covers the failure path of a different function, `readBaseAgain` and `readBaseTip`, and neither reaches the other's unit. The range changed neither case.

Case stands: `apps/desktop/test/base-again.test.ts:51` with `apps/desktop/test/head-runs.test.ts:86`, printed `paired` by the same command, on the same ground: `readBaseAgain` against `readHeadRuns`.

The records the range wrote were read against the merged tree. These sentences hold at the target: the `#239` row of `frame/plan.md` *Overlap with the release*, which says the resolution keeps both changes of the line; `routing.md` *Why this way*, which says the branch merges `release/v0.13.0` once that branch is cut; and the closed first row of `gaps.md` `## Not verified`, which states a dated run at `7494c9915`. The round leaves nothing open. What comes due is the orchestrator's broad run at the target against `origin/release/v0.13.0`, then the inspection again after it. The runs on the real path stay with a person, as Q1 and Q3 give them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is `unverified` at the target. The broad gate's last run, at `7494c9915` against `3ae66377c` (`trail/gate.md`), came before the merge of the base, and the orchestrator's run at `77e577fcf` against `origin/release/v0.13.0` is under way. This round ran no test file. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/trail/gate.md` | the orchestrator, at the broad gate (`node scripts/gate.mjs`) |
| Whether a daemon of this build reads the base again, then the head, and then merges a delegated pull request on GitHub. The merge leaves the machine. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/questions.md` Q1 | a person, as Q1 gives it |
| Whether a press of "Merge" reads the base again and merges on GitHub, on the real path. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/questions.md` Q3 | a person, as Q3 gives it |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff 77e577fcf`, at the repository's top | Exit 0. Two conflict hunks were resolved by hand, one in each of `docs/aicd.md` and `docs/aicd.ko.md`. Each hunk covers the line of item 7 and its `check:` line. |
| A Python script in `<scratch>`, the round's scratch folder, that splits item 7 into sentences at the merge base `3ae66377c`, at `295f6ee76` (#918's side), at `98f2ac2ef` (#239's side) and at `77e577fcf`, and compares the sentences and the rest of each file | The target against #918's side adds only #239's settle sentences. The target against #239's side adds only #918's sentences. The target's `check:` line equals #918's, and #239's side left it as the merge base had it. Outside item 7 and its `check:` line, the target equals #239's side in both documents. |
| A Python script in `<scratch>` that counts each `from` and `to` of `frame/design.md` `## Rule changes` with `git show` at `77e577fcf` and at `origin/release/v0.13.0` | Each of the eight `to` texts stands once at the target, and none stands at the base. Each `from` stands once at the base. |
| `git diff --stat 7b64febed 295f6ee76 -- . ':(exclude)agentory/threads/'`, then `git diff --stat 7b64febed 77e577fcf` over this work's source and test files, `merge-turns.ts` and `github.ts` | The first printed nothing: the branch's own commits in the range change only records. The second printed only `github.ts` and `protocol.ts`, the merge's changes that the confirmations above read. |
| `git show 98550336b -- apps/desktop/src`, searched with `grep -n -E` for `mergeTurns`, `merge-turns`, `pr merge`, `mergePullRequest`, `baseRefName`, `readBaseAgain`, `base-again`, `PullRequestSubject`, `mergeRead` and `pr view` | One match: the context line `import type { MergeTurns } from "./merge-turns";` of `daemon-release-close.ts`, which the base already held. This is a search, and code that does the same thing under other names would escape it. |
| `grep -n` for `personMerges`, `settlesReleases` and `PLAIN` in `watch-merge.test.ts`, `daemon-merge-pull-request.test.ts`, `chain-pull-request.test.ts` and `base-again.test.ts` | No match. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0`, at the repository's top | Exit 0. It named `apps/desktop/src/daemon/daemon-pull-request.ts`: 889 lines, past the guide of 800, and 880 at the merge base with `origin/release/v0.13.0`. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0`, at the repository's top | Exit 0. It printed two `paired` lines by title: `base-again.test.ts:51` with `base-tip.test.ts:49`, and `base-again.test.ts:51` with `head-runs.test.ts:86`. |
