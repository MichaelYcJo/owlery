# Review round 12: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: 7f98778d886100dc7cab38586a75d5dbf67d5c4f, fixes b4e78822bda8279383e75a82a5e49ef67ee6ecd4..7f98778d886100dc7cab38586a75d5dbf67d5c4f
```

This is the verifying round after the fix pass of round 11. Reviewed as code: `3d2a724e6`, `02380b9c5` and `0902f9c85`, with the code they call, and what the merge `5cdaa9314` of `origin/release/next` resolved. The base's own work in that merge, #2128, was not reviewed as code. The probes and the breaks ran in a clone at the target. Carried and not read again: the closes of rounds 6 to 10.

No `must` stands. Both closes of round 11 hold. One `should` is new, and a person meets it rarely.

## Findings

### 1. The pull request says for up to five minutes that the merge waits for the commit of the changed route, though that commit stands

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:396`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts`, the line `signs again 0`
regression: round-11#1
recurs: round-11#2
```

The unit is the refusal in `ChainStartSubject.beginChain` that `3d2a724e6` added. The frame says nothing of the bring-up's start. The fix refuses that start while a change of the route waits, and gives as its reason the sentence that the lists carry while the change waits. The watch stores that sentence with the pull request, where it outlives the wait. The defect comes from the fix.

Why it matters: the text is false once the commit stands. In the probe the change had been committed, and the pull request still read "Owlery's merge of the pull request waits for the commit of your change of the work item's route. Owlery makes that commit itself, and then judges the merge." The next read of the watch puts it right, which comes after five minutes at rest (`github.ts#PR_REST_POLL_MS`), or a chain that starts again hides it at once. Nothing is lost and nobody is asked to act.

A person meets it only where the release branch moved ahead of a pull request whose merge Owlery has, they changed the route at that time, the commit had to wait, and no chain started again after it. On the release branch the chain started for the merge of the base in that state, so the sentence did not come up.

`merge-waits.ts#askedNoneSays` has the sentence that the watch stores for this wait elsewhere, which "stays true until its next read". Not run with the change.

```ts
// apps/desktop/src/daemon/daemon-chain-start.ts, line 396, with the import of `askedNoneSays` in place of `ROUTE_WAIT_SAYS`
      if (takes !== null && held.item.routeChange !== null) throw new StartRefused({ says: askedNoneSays("route"), ends: "itself" });
```

```aicd
verdict: deferred #2006
answer: A `should` past the chain's third finding, so it takes no fix pass. The sentence stands at most until the watch's next read, five minutes at rest, or until a chain starts; nothing is lost and it asks no act of the person. The one-word change stands in this record.
```

## Confirmations

```aicd
confirms: round-11#1
```
What holds: the five cases of round 11's table stop the chain or have the turn opened again, and none opens a pull request. The change that `3d2a724e6` made is the one the round ran, with three additions, each judged here.

- **The start for the merge of the base is refused while a change waits.** It is not silent and does not repeat itself. In the probe, with a signer that refused and the watch reading every 300 ms, the pull request said "… waits for the commit of your change of the work item's route, which was not made: error: the signer refuses. Put that right and Owlery, which tries the commit again by itself, judges the merge once it stands, or merge the pull request on GitHub yourself." as a hold that is the person's. In four seconds the client was sent no new list. The refusal lasts as long as the commit is refused, and the person is told so for all of that time. Once git signed again, the change was committed and the watch judged the merge anew. The base is not remembered as tried, so a later read merges it.
- **A change to the direct route stops the chain.** That is right. With the line taken out, the chain of the same case declared a directory, ran the whole route and opened a pull request, against the choice the store held. Another start is refused with "The work item's route makes no AICD records, so no chain runs for it."
- **"Start the chain again once nothing holds the change."** It is true in each case that prints it: git's refusal, a file somebody else changed, a worktree that takes no commit, two directories that name the branch, a pane's stage, a gate, and a worktree git could not read. The start commits the change itself where the pass has not done so. Where the pass committed it before, the sentence still says what to do, since a stopped chain does not start by itself. `RECORDS_LEFT_WAITS`, whose wait the start itself ends, does not reach it, since `finishCut` settles those records earlier in the same turn.

```aicd
confirms: round-11#2
```
What holds: the four cases give Owlery the merge before they ask for the start, and pass at the target's code. Each still reaches what it holds, the two starts of one chain and the stop behind such a start.

What matched: no chain stops that went on rightly before. With no change of the route, `commitForChain` answers "goes on" without a turn of the worktree and without git. With a change whose commit goes through, it answers the same. With a session at work the chain waits, as before. The new stops are the ones where the change stays uncommitted, and there the release branch goes on at the old route. One of them ends by itself: a gate of the worktree, or an index that another git holds for a moment. The chain then stops where it could have waited, and the person starts it again, as after any other commit of the chain that git refuses.

What matched: the class, listed from the readers of a routing's rows in `apps/desktop/src/daemon` (`routeRows` and the stored `route`). Those that decide a step of the daemon's chain read it after `commitForChain` in the same turn: `chain/standing.ts`, `stage-models.ts`, `stages-before-build.ts`, `route-left.ts`, `chainDirectory` and `runPullRequest`. The merge and the send of marks ask `mergeWaits` right before the act. The person's press of "Merge" reads the stored route. What is left are the two that `gaps.md` names, the chain in a pane (#2200) and a change made while the pull request is being opened, and the change that comes after a turn has asked, which counts from the next turn.

What matched: that last limit for the direct route, read and not run. A change to the direct route that comes in the seconds between that question and the declaration of the directory has the turn declare the whole route. The next turn stops the chain. A person who then presses the start again runs the whole route. The release branch has the same moment and does not stop.

What matched: the merge `5cdaa9314`. Each sentence of both editions of `docs/architecture.md`, `docs/aicd.md` and `docs/product.md`, and of `docs/testing.md` and `docs/roadmap.md`, stands as often as the two sides and their base give it, so no sentence of #2037 or #2128 is lost. The comment in `watch-merge-cases.ts` holds both sides. No sentence contradicts another: #2128 says what counts as a check that runs, and #2037 what the daemon looks at again after it has judged. In `release-merge.ts` the look stands after the reads of the workflow runs, of the message and of the base, right before the merge.

What matched: the texts of `3d2a724e6`. Both editions of the two sentences of `docs/architecture.md` say the same and hold in the code, and so does the changelog's line, the pane's chain in it included.

What matched: the case-candidates line `paired titles 20/28` of `chain-branch-name.test.ts:241` with `chain-branch-name.test.ts:260`. Both stand: one holds the branch's new name and the other the change of the route, which two different commits of the turn make.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the turns of a running chain, and the range leaves its length as it was.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the lines added refuse one.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` holds the bring-up of a branch to its base, and the case added is one of it.

One subject: `apps/desktop/test/daemon-release-close.test.ts` holds the close of a release, and the range's own commits add nothing to it.

Cases that drive another program:

- `apps/desktop/test/chain-branch-name.test.ts` "stops the chain before any stage where it is a change of the route that waits instead": the start stands on the refused try, shown reached by `waits`; the reads on the stopped chain
- `apps/desktop/test/chain-branch-name.test.ts` "stops the chain at a cleared head": the first start stands on the refused try, the second on the stop before it and on the gate's turn, the third on the second stop; the reads on each stop's sentence and on the chain at rest
- `apps/desktop/test/chain-branch-name.test.ts` "commits a second change of the route": the second change stands on the held commit of the first, shown reached by the wait for it; the read on the chain at rest
- `apps/desktop/test/chain-branch-name.test.ts` "stops the chain where the person changed the route to the direct one": the change stands on the turn that asks for the commit, shown reached by the wait on `asked`; the reads on the stopped chain
- `apps/desktop/test/daemon-bring-up.test.ts` "starts no chain for the merge of the base while a change of the route waits": the change stands on git's held test of the merge, shown reached by the wait for it; the release on the refused try; the last read on the answer to `readLists`
- none in `apps/desktop/test/chain-start-beside.test.ts`, `apps/desktop/test/daemon-wait-stop.test.ts` and `apps/desktop/test/release-merge.test.ts`: the lines changed give a choice or an argument before anything runs

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the head. The last broad gate ran at `bf6c5fcfa` | `trail/gate.md` | the broad run |

## Probes

Each file ran with `node scripts/test-in-electron.mjs <file>` from `apps/desktop` of a clone, on real git and with a stand-in for `gh`, all in one run.

| Command | Result |
|---|---|
| `test/test_tmp_wait.test.ts`: the case of `daemon-bring-up.test.ts` with a watch that reads every 300 ms, a signer that refuses for five seconds and then signs | the refusal's reason stands with the pull request throughout, and no list is sent in four seconds; after the commit the stored sentence of the wait stands until the next read, and a chain then starts, which runs the stage the new head owes |
| `test/test_tmp_b_takes.test.ts`, a copy of `daemon-bring-up.test.ts` with the refusal of `daemon-chain-start.ts:396` taken out | the new case fails |
| `test/test_tmp_b_direct.test.ts`, a copy of `chain-branch-name.test.ts` with the stop for the direct route taken out | the new case fails: the chain runs the whole route and opens a pull request |
| `test/watch-marks.test.ts`, `test/release-merge.test.ts` and `test/daemon-release-close.test.ts`, which the merge and `0902f9c85` touch | pass |
