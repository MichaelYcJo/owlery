# Review round 11: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: 08a96e985, fixes 1e8be32dd..08a96e985
```

The round answers the two findings of round 10. The fixes stand in 3b60aadc1 and 03951a803. Its runs were made in a clone at the target.

## Findings

None.

## Confirmations

```aicd
confirms: round-10#1
```
What holds: `chainSet` reads the records after the store took the chain and before it sends the lists, with nothing awaited between the three. A work item the store no longer holds still returns with no read and no send, and a write of the file that fails is logged and goes on to both. The request is judged before the read again, as at the base. The unit has one way in, its arguments, and each way out was read. Under the break of finding 2 both forms of the merged case lose the step, and with the code as built both show it in the lists of the stop.

```aicd
confirms: round-10#2
```
What holds: with `chain.state !== "rested"` in place of `chain.state === "running"`, both forms of "starts no ruling on the questions of a %s where the merge comes during that stage" fail at the new assertion, on an empty list of steps.

What matched: whether an assertion can fail by time alone. None of the new ones can, by the order in which things happen.

- *"says once that the pass did not carry a reversal out"* reads the last lists that show the chain running. The cut pass's commit has the record read in `cut-commit.ts#finishes`. Only after that does the chain list the pass as finished, and then the next round and the inspection, each by a send of its own while it runs. So lists with the answer go out while the chain runs, whatever the speed, and they reach the client before the lists of the end, over one connection in order. Any later read finds the same record. No stage after the pass writes a decision, so the one decision asserted stays the only one. The case that was red on GitHub's runner stood on a read that only the timer made. This one stands on a read the chain waits for.
- *"starts no ruling on the questions of a %s"* reads the lists of the stop, which hold what the stop read in the same act.
- With each read on the timer and at a client's connection begun 8 s late, and each turn of a chain begun 2 s late, both forms of the merged case, the case of the reversal, the three forms of S2 and the case of `chain-left-steps` passed.

What matched: whether what worked before still works, and whether tests protect the change. The seams are the read in `chainSet` with its condition, and the read of the pass's commit in `daemon-chain-run.ts#readsRecord`. Each was broken and turned its own case red. The case of the reversal holds its read by itself again, which round 10 found lost.

What matched: the texts against the code.

- The changelog's bullet holds. The decision, question or step comes with a chain that ends, stops or waits. It can come up to about three seconds later while a chain goes on to its next stage, and for a check in a pane.
- The comment of `chainSet` and the one above the read say what the code does and why.
- The line added to `gaps.md` *Not done* holds, and so do *Scope* item 5 and the sentence added to *User flow* of `frame/design.md`, and the two rows changed in `frame/plan.md`. The nit of round 10 is answered by the two lines of the design.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run from the top, printed no line.

Cases that drive another program: none in `apps/desktop/test/chain-merged-meanwhile.test.ts`, `apps/desktop/test/chain-stage-cut-worktree.test.ts`: the changed cases drive a daemon the test makes in its own process and a stand-in for `gh`, and wait for the chain's stop or end

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a work item's chain, what refuses it and the one write of a chain, whose read moved within it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck over this tree | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/gaps.md` *Not verified* | the orchestrator's broad run |
| Whether the cases pass on GitHub's runner | `apps/desktop/test/chain-stage-cut-worktree.test.ts` | the orchestrator, by the release's check |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs --project daemon test/chain-stage-cut-worktree.test.ts test/chain-merged-meanwhile.test.ts test/chain-left-steps.test.ts -t "says once that the pass\|starts no ruling on\|sends that step in the first\|holds the record, the step, the mark"`, with a wait of 8 s at the top of `daemon-reads.ts#readCommits` and one of 2 s in each turn of `daemon-chain-run.ts#runChain` | 7 passed |
| the same command with no wait, the two calls in `daemon-chain-run.ts#readsRecord` replaced by `void held;` and `chain.state === "running"` of `chainSet` replaced by `chain.state !== "rested"` | 3 failed: the case of the reversal at its new assertion, and both forms of the merged case at theirs; 4 passed |
