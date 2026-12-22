# Review round 7: 1797893289-a-repository-names-the-check-that-runs-its-suite

```aicd
target: b4a5992fc, fixes c7a6669cc..b4a5992fc
```

This is the verifying round after round 6. The range holds no merge of the base. Beside the fix it holds the fix of #1752, one case of `apps/desktop/test/unsaved-edit-kept.test.ts`. This round found nothing new, so the chain that round-5#1 opened gains no third finding.

## Findings

None.

## Confirmations

```aicd
confirms: round-6#1
```
What holds: `apps/desktop/src/daemon/commit-reads.ts:448` gives the newest commit that is a merge or changes a path outside the closing records, so the closing records alone follow the commit an inspection is owed on. The merge and the head then share one commit with the base, and an inspection that clears the merge holds at the head. With the merges left out again, both new cases of `apps/desktop/test/chain-test-runner.test.ts` fail, the first at round 6's merge that brought no path.

What holds: the fix is better than the one round 6 gave. Round 6's text moved the commit only while the newest verdict read `cleared`. After a `withheld` run on the merge it named the commit before the merge again, which cost one inspection more before it settled. The committed fix depends on no verdict.

What matched: `newestCommitOutside` has two callers, both in `apps/desktop/src/daemon/chain/standing.ts`, one for a base that names no check and one for a base that names one. Both set `Standing.inspected` alone. The other reads of the branch's own line use `lineCommitsOutside` and `firstCommitOutside`, which did not change.

What matched: no work item owes a gate it did not owe before, or loses a cleared inspection. The gate is read from `gateHolds` and `checkOwed`, and a cleared inspection from `keeps`, and none of them reads `inspected`. `apps/desktop/src/daemon/chain/step.ts:519` names `inspected` only where an inspection is owed already.

What matched: one answer changes, and only for a merge that brought no path but a closing record. `unconfirmedBy` (`apps/desktop/src/daemon/chain/step.ts:542`) compares the newest verdict's commit with `inspected`. Where a `withheld` verdict left a finding unconfirmed and such a merge follows it, the order now owes the inspection on the merge, and no longer the verifying round. That is what its docstring says of a verdict on another commit, and what a merge that brought a path already did. The new inspection is asked for the same confirmations.

What matched: the case of U8 still holds what `apps/desktop/src/renderer/unsaved-edits.ts:68` says, one hand-over at a time. The page reads an answer's text before it acts on it, so the note of the answer stands before the send that follows it, and the order that failed can no longer be read. With `if (state.onItsWay) return "wait";` taken out of `apps/desktop/src/renderer/view/unsaved-edits.ts`, the case failed five times of five with `sent sent kept kept`.

What matched: typing the three words in one task loses nothing the case asserts. The words were inserted as text before too (`Input.insertText`), and no key was pressed for them. The editor takes the three as one change, so the page makes two hand-overs in the case, ` typed` and then the rest, where separate insertions could make more. The words wait where the hand-over of ` typed` is still on its way, as it was in each run. Where that answer came first, the case would pass without a wait, and it would not fail wrongly. That an edit replaces one that waited is asserted by neither form of the case.

What matched: both new bullets of `changelog.md` hold. A merge of three parents on a route with no review round did repeat the inspection at the gate's commit under no name, which the changed case of `apps/desktop/test/pr-check-gate.test.ts` now settles in the daemon and in the check. The bullet on #1752 says what the case did, and that the window did not change. The two sentences that round 6's nit named are corrected.

What matched: the files past the guide have the lengths round 5 judged. The one line `case-candidates.mjs` prints for the work's own cases is the pair round 5 judged, and it stands.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the desktop app's whole suite, the repository-wide lint and the typecheck pass at the target. The suite is `unverified` | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the broad run |
| Whether the case of #1752 stays green in the hosted `app` jobs, whose count the issue asks for from the merge on, as `docs/roadmap.md:150` keeps it | issue #1752 | the orchestrator, on the issue, which the merge leaves open until the count ends |

## Probes

| Command | Result |
|---|---|
| `agentic mutate` on `apps/desktop/src/daemon/commit-reads.ts`: a merge not counted | red, two cases of `test/chain-test-runner.test.ts` |
| `agentic mutate` on `apps/desktop/src/daemon/chain/standing.ts`: the gate's commit wherever closing records alone differ; `closing` in place of leaving every path out there | both red, over `test/chain-test-runner.test.ts` and `test/pr-check-gate.test.ts` |
| the U8 case with a print of its notes and of each text handed over, the code as it is | passed three times, each `sent kept sent kept`, with two texts |
| the same with the wait taken out of `apps/desktop/src/renderer/view/unsaved-edits.ts` | failed five times of five, each `sent sent kept kept` |
| the same with the words inserted one change at a time | passed three times, and failed three times of three with the wait taken out |
| the same with an edit that waits not replaced by a later one | passed, in both forms of the case |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | as *Confirmations* gives them |
