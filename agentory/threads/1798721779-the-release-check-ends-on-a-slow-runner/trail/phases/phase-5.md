# Phase 5: 1798721779-the-release-check-ends-on-a-slow-runner

## What this phase found

**The cause is one act of the daemon that wrote a decision and did not read it.** The record of a passed check can hold a decision that names the ignored files that changed (`stage-records.ts#recordGate`). Nothing in the chain read the record for the lists after that commit, so the decision came with the daemon's next read on its timer, which begins 3 s after the one before. With that read held back until 8 s after the chain's end, the lists of the chain's end held decisions 1 and 3 of `chain-stage-cut-worktree`'s case, as in both logs of GitHub, and decision 4 came with the first read after the hold, in each of its three forms. With no hold the lists held all three at once. So no list stays wrong, and the fix is in `daemon-gate.ts#GateSubject.gateRun`, which reads the record before it stores the stage's end.

**The places where a check's run is recorded.**

| Place | Do the lists follow? |
|---|---|
| A check of the daemon's chain that passed, at its first or its second run | With the stage's end, by the new read |
| A check of the daemon's chain that failed, was stopped or reached its limit | It writes no decision. Its failure record stands in `trail/gate-failures/`, which the lists do not carry, and its stage's failure is stored with the chain |
| A check whose record git refused | The run fails with git's words and the record holds no new decision, so nothing is read |
| A check in a pane, by the chain command | At the next read on the timer. The command commits the record in its own process, and there is no stored chain whose end could come before the decision |
| A daemon that closed while the record was committed | Nothing is read, and the next daemon reads the record as a client connects. No case holds this guard |

**Not every other stage reads the record as it writes it, so the same lag stands elsewhere.** The daemon reads the record at once after a judgment of the orchestrator's (`daemon-record.ts#decided`, `#leftStep`), after a fix pass's answer to a reversal and after the commit of a cut stage (`daemon-chain-run.ts#readsRecord`). It does not after a step or a question of a stage's own answer. With the timer's read held back, the chain of `chain-left-steps`'s first case rested with 0 steps in the lists where the inspector's answer had left one, and the step came 691 ms later by another read. That case waits for the step already. `gaps.md` *Not done* names what would cover every stage.

**The case of the fix runs with no read on the timer** (`commitPollMs: 600_000`), so it fails at any speed of the machine where the read is taken out:

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --replace "this.record.readRecord(held);" "" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --project daemon test/chain-stage-cut-worktree.test.ts -t \"holds the record, the step, the mark\"'"
red: the cases failed against the mutation (exit 1) (42.0s)
```

The `readLists` that `aa475c021` gave the case is out again.

**The list of the cases.** The TypeScript compiler, over the program of `apps/desktop/tsconfig.json`, listed each place of `apps/desktop/test` that names `decisions`, `questions`, `steps`, `stageQuestions`, `refusals`, `notices`, `noBatch` or `unread` as a property, an element, a binding or a key. Each place in a file that runs a chain was read, and so was each file of the layer `app` that runs one. These read the lists after a chain's end, or while its chain runs, with no wait for what they read. The others wait, or read what the act they wait for sends. Each of these but the first held with the timer's read held back:

- `chain-stage-cut-worktree`, the three cases of S2: the check's decision, mended in the daemon.
- `chain-stage-cut-worktree` "says once that the pass did not carry a reversal out": the commit of the cut pass reads the record. The case failed with that read and the timer's taken out.
- `chain-stage-refused` "stops the chain once more where the commit": the decision of a stage that runs again is read as it is committed.
- `chain-handover` "commits the orchestrator's choice easiest to undo", and `chain-judgments` at its route's decision and at its step 4: a judgment of the orchestrator's is read as it is written.
- `chain-judgments` at its applied reversal, and `chain-reversal-answers`: the fix pass's answer to a reversal is read as it is written.
- `chain-no-request` "rules first on a question a stage asked", which looks for an absence: the question stands in the record before the chain starts, and the ruling's decision has the record read again after it. The case needs no change.
- `chain-stage-questions` "lapse a cleared inspection at the commit of the pass that asked", which looks for an absence: nothing read the record after the pass had asked, so the case passed without having looked. It asks for that read now, by `readLists`.

The last two were run with the timer's read held back and `records-sent.ts` changed to send a stage's questions as the window's. `chain-no-request` failed, and `chain-stage-questions` passed before its change and failed after it, with the two questions in the lists.

**Documents.** `docs/testing.md` gains no sentence: no case waits for a list that the chain's end leaves behind, and the one `readLists` added asks for a read that an absence needs. `docs/architecture.md` says that the decision shows in the work item's view and not when, in both editions, and that holds.

**The read of the sentences.** The comments that the phase's commits add and the fragment's new bullet were read against HEAD, and none was false. The row of `frame/plan.md` *Judgments of the run* that opens phase 5 calls the wait the one fix, and the row after it takes its place.

**The search for the fact the change changed**, which is when the lists carry a check's decision:

```
git grep -n "readRecord(\|readsRecord" -- apps/desktop/src
git grep -n "recordGate" -- apps/desktop docs
git grep -n "work item's view shows it" -- docs/architecture.md
```

Cases that drive another program: none in `apps/desktop/test/chain-stage-cut-worktree.test.ts` and `apps/desktop/test/chain-stage-questions.test.ts`, whose changed cases drive the test's own daemon through its client
