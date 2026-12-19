# Review round 3: 1797704552-the-daemon-merges-the-base-into-open-work-items

```aicd
target: 06e43000f, fixes 8ca167bc1..06e43000f
```

This is a verifying round. Round 2 opened no finding, so this round answers no close. Its range holds the drawing `user-flow.md` (`3440ca790`) and its redraw (`06e43000f`) after the inspector withheld it on the gate's failure branch, the row of the title's prefix in `frame/plan.md` *Judgments of the run* (`33392c2b5`), the broad run's record `trail/gate.md` and the withheld `inspection.md` (`da8491533`), and `87ecf07d4`, which rewrites one comment in each of `apps/desktop/src/daemon/base-bring-up.ts` and `apps/desktop/src/daemon/daemon-bring-up.ts`. `<scratch>` below is this round's scratch directory, and `<scratch>/clone` is a `git clone --no-local` of the branch at the target, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in.

Carried from rounds 1 and 2 and not re-established: where the turn of a base is judged (`base-bring-up.ts#turnFreed`), where it is taken and freed (`daemon-bring-up.ts#BringUpSubject`), and the three calls of `onRead` in `daemon-pull-request.ts#PullRequestSubject.mergeRead`. The range changes none of these lines. Every verdict below was reached at the target.

## Findings

This round opens no finding.

## Confirmations

What matched: whether the change does what the issue asks. The range adds no behaviour: `87ecf07d4` changes two comments, and every other commit of the range changes the work item's records alone. The issue's three *Done when* items stand as rounds 1 and 2 read them. Read `gh issue view 683` and `git diff 8ca167bc1..06e43000f -- apps/`.

What matched: whether what worked before still works. `87ecf07d4` rewrites the citation `daemon-pull-request.ts#mergeRead` as `daemon-pull-request.ts#PullRequestSubject.mergeRead` at `apps/desktop/src/daemon/base-bring-up.ts:63` and `apps/desktop/src/daemon/daemon-bring-up.ts:119`. These are the two places the inspector's run of `apps/desktop/test/citations.test.ts` named. `mergeRead` is a method of `PullRequestSubject` (`daemon-pull-request.ts:609`), and the same `Class.member` form already stands at other places of the tree, such as `apps/desktop/src/daemon/pull-request-watch.ts:79`. Executed `git grep -n -F "#mergeRead" -- apps docs scripts`, which printed nothing, so no other citation of the old spelling stands in the code or the documents. This search is a sample, since a citation of another method in the same wrong form escapes it. The broad run's `citations.test.ts` reads every citation, and it is the orchestrator's.

What matched: whether the tests protect the change. The range touches no seam that the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names. A comment is no seam, so the range owes no break and no new case.

What matched: the drawing read against the tree, its `unverified` fix-pass branch above all. The order of the decisions from `keeps` to `merge` is the order of `daemon-bring-up.ts#BringUpSubject.onTip` (local base, fetch, test, `ahead`, `tried`, start) and of `daemon-chain-start.ts#ChainStartSubject.startBringUp` (a pane's stage). The fix-pass branch (`user-flow.md:27-28`, edges `:62-65`) holds as drawn for a failed run of the gate. `chain/failed-gate.ts#handsOver` hands the failure over only where the route at the head is not `straight to the PR`, and `#afterFailure` stops at a repeat, a rejection, a record that no longer holds and the ceiling of rounds. While the pass runs, the chain stays `running`. `pull-request-watch.ts#watches` reads no pull request whose chain runs. `turnFreed` returns false for a holder whose chain is `running` and that no read is given for, which is the only way `BringUpSubject.ahead` reads the holder at another work item's read. So the holder keeps the turn through the fix pass, its round, and the gate run again at the fixed head. The two places where the drawing and the tree differ are rows of `## Nits`. Read at the files named.

Whether a case is owed for the turn held through a fix pass: none is owed. Each link of that path is held by a case that can fail. The turn kept for a chain that runs is held by `apps/desktop/test/base-bring-up.test.ts:70`, which phase 3's mutants of `turnFreed` broke. The watch skipping a pull request whose chain runs is held by `apps/desktop/test/pull-request-watch.test.ts:57`. The chain handing a failed check to a crafter's pass and running on is held by `apps/desktop/test/chain-gate-failures.test.ts:84` (#147). This work adds no code on that path: the bring-up's chain reaches the gate's failure through the same `daemon-gate.ts#runGate` as every chain, and the turn is read from the stored chain alone. A world case of `daemon-bring-up.test.ts` that runs a pass after the merged head's gate fails would hold no fact that these three cases do not already hold, at the cost of a crafter's and a proofer's stand-in in a world of two work items. Nor does the range change any of this behaviour, so the *Regression test* row of `skills/code-review/SKILL.md` *Probes and regression tests* owes nothing here. A8 of `frame/design.md` says the opposite of the tree on this path, and that stands as a row of `## Nits`.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the chain's run alone. The range does not change it, and this work's lines there carry the base the start names to the run's first act and drop it after that act.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's read of a pull request and its merge. The range does not change it, and this work's lines there only call the bring-up, whose logic stands in `daemon-bring-up.ts` and `base-bring-up.ts`.

The case at `apps/desktop/test/base-bring-up.test.ts:66` stands. `case-candidates.mjs` pairs it with cases of other subjects by its one-assertion shape, and it is the one case that pins the text of `behindSays`, since the daemon's cases build their expectation from that function.

The cases at `apps/desktop/test/daemon-bring-up.test.ts:579` and `:590` stand as two. The first sets the holder's check failed (`failing-1`), so the watch holds the merge before the turn and calls `onRead` there. The second sets a workflow run of the head in progress (`running-1`), so the checks read passed and the merge is held inside the turn, at the other call of `onRead`.

## Nits

| What differs | Location |
|---|---|
| The node `gateFails` says "The pull request carries the gate's sentence". At the target, the gate's sentence stands as the chain's sentence (`chain.says`), on the work item's line. The stored pull request's `held` carries no sentence of the gate. The merged head stands on the local branch and is not pushed, and `PullRequestSubject.mergeRead` reads the branch's head with `branchHead`, so a read of the watch after the stop holds the merge with the sentence of `chain/pull-request.ts#mergeOwed` for a pull request whose head is not the branch's: "The pull request's head af25afe is not the branch's head dca922d, so Owlery does not merge it." (`## Probes`). A redraw that says the chain stops with the gate's sentence on the work item's line, and the next work item of the base takes its turn, states the tree. The inspector reads `user-flow.md` at step 4 of `agents/inspector.md`, and a drawn outcome that HEAD contradicts is a `withheld` reason there. | `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/user-flow.md:29` |
| The decision `handsOver` names the route, the ceiling and the earlier failure records, and leaves out two conditions of `chain/failed-gate.ts#afterFailure`. A run of the gate that a stop ended (a request, the run's time limit, the daemon's close), or whose command did not start or was ended by a signal, is no failure alone (`failedAlone`), and it stops the chain on every route. The drawing sends it to the fix pass. An open failure record of the check that still holds at the head is handed to its pass even at the ceiling of rounds, where the drawing stops. | `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/user-flow.md:27` |
| A8 says that after the gate fails at the merged head "the turn of the base is free (H4)", for every route. On a route with review rounds below the ceiling, the chain hands the failure to a crafter's pass and keeps running, and `turnFreed` keeps the turn for a chain that runs. H4 frees the turn where the chain stops, which agrees with the tree. A8's case (`apps/desktop/test/daemon-bring-up.test.ts:613`) runs a world whose route takes no round, where the chain stops. | `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/frame/design.md:88` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target. The second row of `gaps.md` `## Not verified` hands it to the orchestrator labelled `unverified`, and that label is honest: the broad run of `trail/gate.md` failed at `33392c2b5` in `apps/desktop/test/citations.test.ts`, and this round ran one case of `daemon-bring-up.test.ts` and no suite. | `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` at `<root>` | exit 0; named `daemon-chain-run.ts`, 930 lines against 925 at the merge base, and `daemon-pull-request.ts`, 915 against 889, each judged under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` at `<root>` | exit 0; two `paired` lines, judged under `## Confirmations` |
| `git grep -n -F "#mergeRead" -- apps docs scripts` at `<root>` | exit 1; printed nothing |
| In `<scratch>/clone`, A8's case at `apps/desktop/test/daemon-bring-up.test.ts:613` given, after its last line, a second `readLists`, a wait for the first work item's pull request to store a read later than the one it held, and an assertion that fails with the stored `held`, `failure`, `head` and the chain's sentence; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t '\(A8\)'` in `<scratch>/clone/apps/desktop` | exit 1, at the added assertion alone, as intended. At that later read, `held` read "The pull request's head af25afe is not the branch's head dca922d, so Owlery does not merge it.", `failure` null, `head` the head the pull request had, and the chain's sentence "The broad gate failed: the command exited with code 1.". An earlier form of the probe that read at once after A8's own `readLists` found `held` null. Restored, and `git -C <scratch>/clone status --porcelain` printed nothing |
