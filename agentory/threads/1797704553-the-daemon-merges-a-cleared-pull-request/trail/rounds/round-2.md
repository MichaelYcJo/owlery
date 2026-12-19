# Review round 2: 1797704553-the-daemon-merges-a-cleared-pull-request

```aicd
target: 7b64febed, fixes 5320f374a..7b64febed
```

This is the verifying round after round 1's fix pass. It reviews the diff of `e442e0123`, `ff2e5f363`, `0ba0f0c55`, `0f2988065` and `7b64febed`. From round 1 it carried where to look: the watch's merge read in `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.mergeRead`, the press in `apps/desktop/src/daemon/daemon-merge-pull-request.ts#MergePullRequestSubject.press`, the release close's merge in `apps/desktop/src/daemon/daemon-release-close.ts`, and the probe of its `## Probes`. It carried no verdict. Each verdict below was reached at the target.

## Findings

This round opens no finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `mergeRead` now reads the pull request's base again first (`apps/desktop/src/daemon/daemon-pull-request.ts:627`). It then reads the branch's head again (`:629`) and checks the head and `mergeWaits` in one condition (`:630`), with no await between that check and `gh pr merge` (`:631-633`). One local `git rev-parse` is the only call between the head's read and the merge call, which is the smaller window round 1 weighed. This round re-ran round 1's probe as the case the fix added, which is that probe's case: it passed at the target. With the clone's `mergeRead` put back to the order before the fix, head read first and base read second, the same case failed. Its list held `pr merge .../pull/1 --squash --match-head-commit 90be960…` after `landed 1` (`## Probes`). So the case opens the window the race needs. Its stand-in makes the commit inside the base read's answer, in the worktree the read runs in (`apps/desktop/test/watch-merge.test.ts:149`), and notes `landed 1` only where the commit went through. So the case cannot pass on a commit that never landed. The close's `agentic mutate` claim, that dropping `now !== head` or `this.mergeWaits(item.id)` turns a case red, was read as a claim. Each replaced text is the seam's own line, and the tests command runs `watch-merge.test.ts` and `chain-pull-request.test.ts` on the watch's side. The fix replaces no mechanism. It keeps the same reads and the same comparisons, and only moves the base read ahead of the head read. The places the close lists as rewritten now say "the last read of GitHub", and round 1's search, run again at the target, prints no place in the code or the policy documents that still says the base read is the last read of all.

The crafter left the press's code as it was. Its grounds hold. The press reads the branch's head once, at the press (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:158`), and names it to GitHub with `--match-head-commit`. At the merge base it read no head again either. Its turn already held a wait of any length before `gh pr merge`, behind every earlier merge into the base. So a commit that lands locally during that wait was never re-read, and the base read does not open that gap. After the base read the press calls only `runnable` (`:197`), which is synchronous and reads the daemon's state, and then `gh pr merge` (`:200`). `docs/aicd.md` item 7 holds the press to the conditions it lists "at the press", and a local commit that GitHub does not hold is none of them. No sentence of the policy says the press reads the head again.

```aicd
confirms: round-1#2
```
What holds: `docs/aicd.md:247` now says "Before it asks GitHub to merge a work item's pull request, Owlery reads that pull request's base on GitHub once more, as its last read of GitHub", and adds "The close of a release does not read the release's pull request's base again before its merge." That holds at the target: `apps/desktop/src/daemon/daemon-release-close.ts` is unchanged by the work and calls no `readBaseAgain`. The press's sentence ends "as Owlery's merge of a work item's pull request does". `docs/aicd.ko.md:247` says the same in each of the three places. The changelog's first heading names a work item's pull request, and its body ends with the release close's sentence. Round 1's search for the words of the claim, run again at the target, prints only the frame's new `to` texts, the phase record, round 1's record and the new Korean press sentence, each narrowed (`## Probes`). Each `to` of `frame/design.md` `## Rule changes` stands verbatim in its file at the target.

What matched: whether the fixes do what the issue asks, for the part this work takes. The issue asks that the daemon merge a delegated pull request "never into the default branch". The watch still refuses a base that moved at its last read of GitHub (`apps/desktop/src/daemon/daemon-pull-request.ts:631`), and the press still refuses one at its read (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:198`), read.

What matched: whether what worked before still works, inside the fix diff. A head that moved still returns the read with no hold, as at the merge base, and now does so after the base read rather than before it. A base that moved at an unmoved head still holds the merge with that read's sentence and notes no merge asked (`apps/desktop/src/daemon/daemon-pull-request.ts:630-631`), read. Where both moved, the watch holds nothing and its next read judges again. That changes no case's result, since the head's move already owes the inspection again. The A1 and A6 case still finds no call of `gh` between each base read and its merge, since the stand-in notes `gh` calls alone and the head is read with git (`apps/desktop/test/watch-merge.test.ts:233-242`), read.

What matched: whether the tests protect the fix. The fix diff touches one seam, the order of the watch's base read and head read in `mergeRead`. This round broke it in its clone, and the new case failed (`## Probes`). The case drives a daemon, and it reads the stand-in's list only after the harness waits for the second pull request's merge. That merge waits for its turn of the base until the first pull request's merge read has ended, as the A6 case holds. So the read stands on a state the program reached, and not on the clock.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The fix range moved lines inside `mergeRead` and left the file at 889 lines. It still holds the watch's pull request subject, while the read of the base and its judgment stand in `base-again.ts`.

Case stands: `apps/desktop/test/base-again.test.ts:51` and `apps/desktop/test/base-tip.test.ts:49`, printed `paired` by `case-candidates.mjs` on their titles. Each covers the failure path of a different function, `readBaseAgain` and `readBaseTip`, and neither reaches the other's unit. The fix range changed neither case.

Case stands: `apps/desktop/test/base-again.test.ts:51` and `apps/desktop/test/head-runs.test.ts:86`, printed `paired` by the same command, on the same ground: `readBaseAgain` against `readHeadRuns`.

The case the fix adds, `watch-merge.test.ts` "asks no merge where a commit lands on the branch while GitHub answers the read of the base again", covers what no other case of its group covers: the order of the head read after the base read. The command printed no line for it.

## Nits

| What differs | Location |
|---|---|
| The third correction row says the frame's sentences "are written in place after the fix pass", and names A1 among them. The fourth row writes H1, the rows of *Alternatives considered*, *Delivers*, the `to` texts and *Operational impact* in place, and neither A1 nor *Scope* item 1. A1 still says "No call of `gh` or of git stands between that read and the merge call", and *Scope* item 1 still says the base "is read once more, last". The watch now reads the head with git after the base. The third row stands as the frame's statement on both sentences, so no reader builds to them. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/plan.md` *Judgments of the run*, the fourth row |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is `unverified` at the target. This round ran one case of `watch-merge.test.ts`, at the target and against a break. `gaps.md` gives every other file `tests-reading.mjs` prints to the broad gate, the built-app files among them. The label is honest. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/gaps.md` *Not verified*, first row | the orchestrator, at the broad gate (`node scripts/gate.mjs`) |
| Whether a daemon of this build reads the base again, then the head, and then merges a delegated pull request on GitHub. The merge leaves the machine. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/questions.md` Q1 | a person, as Q1 gives it |
| Whether a press of "Merge" reads the base again and merges on GitHub, on the real path. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/gaps.md` *Not verified*, third row | the orchestrator, who takes the run or gives it to a person |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0`, at the repository's top | Exit 0. It named `apps/desktop/src/daemon/daemon-pull-request.ts`: 889 lines, past the guide of 800, and 880 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0`, at the repository's top | Exit 0. It printed two `paired` lines, `base-again.test.ts:51` with `base-tip.test.ts:49` and with `head-runs.test.ts:86`, by title. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts -t "a commit lands on the branch"` in `<clone>/apps/desktop`, where `<clone>` is a `git clone --no-local` at the target in the round's scratch folder, with the worktree's `node_modules` copied in. This is round 1's probe, run again as the case the fix added. | Exit 0. 1 passed, 17 skipped. |
| The same command, with `mergeRead` in the clone edited to read the branch's head before the base, the order before the fix, and restored with `git checkout` afterwards | Exit 1. The case failed: the list held `landed 1` and then `first-work pr merge .../pull/1 --squash --match-head-commit 90be960…`. |
| `git grep -n -i -e "read last" -e "last read" -e "as its last" -e "no call between" -e "after the head is read again" -e "last call before" -e "then the pull request's base on GitHub again"` over the changed files, the two documents and the work item's frame, changelog and `gaps.md`, at the target | The code and the policy documents say "the last read of GitHub" where they state the order. The other matches are G4, which states the tree at `3ae66377c`, the frame's rewritten rows, and lines where "last read" means something else. |
| `git grep -n -F` with the five phrases of round 1's finding 2 over `docs`, `apps` and the work item's directory, at the target | It printed the frame's `to` at `frame/design.md:122`, the phase record, round 1's record and `docs/aicd.ko.md:247`, whose match is the new press sentence, which is narrowed. |
