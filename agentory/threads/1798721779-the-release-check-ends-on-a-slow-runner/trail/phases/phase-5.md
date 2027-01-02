# Phase 5: 1798721779-the-release-check-ends-on-a-slow-runner

## What this phase found

**The cause is that no read followed what a stage wrote last.** A stage writes decisions, questions and steps into the work item's record, and the daemon read most of them for the lists on its timer alone, a read that begins 3 s after the one before. With that read held back until 8 s after the chain's end, the lists of the chain's end held decisions 1 and 3 of `chain-stage-cut-worktree`'s case, as in both logs of GitHub, and decision 4, which the record of the check brings (`stage-records.ts#recordGate`), came with the first read after the hold, in each of the case's three forms. In `chain-left-steps`'s case of the pull request the chain rested with 0 steps in the lists where the inspector's answer had left one. So no list stayed wrong, and the lists were late. Only a judgment of the orchestrator's (`daemon-record.ts#decided`, `#leftStep`), a fix pass's answer to a reversal and the commit of a cut stage (`daemon-chain-run.ts#readsRecord`) had the record read at once, and they still do.

**The read stands in `daemon-chain-start.ts#ChainStartSubject.chainSet`,** before it stores a chain that does not run and sends the lists, so the end and the records go out in one send. A read after the check's record alone was built first, in `0ab8c910b`, and `5a1c1734f` takes it out.

| A chain that comes to rest | Does it pass the read? |
|---|---|
| A run that ended, rested on a hold or on the usage limit, was parked on the person's questions or stopped, by `daemon-chain-run.ts`'s `rest` | Yes |
| A start that is refused and stored (`storeRefusal`) | Yes |
| A wait that the person stops (`daemon-wait-word.ts`) | Yes |
| A resting chain whose sentence a hold writes again | Yes, though nothing ended |
| A daemon that closes while a chain runs | No. It stores no end, and the next daemon's load gives the chain as stopped |
| A daemon that crashed while a chain ran | No. The load of the store gives the chain as stopped (`chain/store.ts`), and the daemon's first read of the records comes as a client connects |
| A check in a pane, by the chain command | No. It stores no chain. Its decision comes at the next read on the timer |

**What one read costs.** It runs on the daemon's one thread. `readRecord` with its write of the times was timed 60 times at each size, in a daemon of a case on one Mac with other runs beside it. The work item also held 19 round records and a `trail/gate.md` with some 40 more runs than it began with.

| `decisions.md` | Median | Longest |
|---|---|---|
| none | 0.5 ms | 1.3 ms |
| 40 decisions, 10 questions and 10 steps, 60 KB | 1.1 ms | 8.7 ms |
| 200 decisions, 50 questions and 50 steps, 300 KB | 3.4 ms | 17.5 ms |

The read on the timer takes the same for every open work item every 3 s while a client is connected, and a chain's end comes once in a run of stages that take minutes, so the new read adds little.

**Both cases run with no read on the timer** (`commitPollMs: 600_000`), so they fail at any speed of the machine where the new read is taken out. Four failed: the three forms of S2, each with decision 4 missing, and `chain-left-steps` "sends that step in the first lists that show the chain at rest", with no step.

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --replace "if (ends !== undefined) this.readsRecord(ends);" "" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --project daemon test/chain-stage-cut-worktree.test.ts test/chain-left-steps.test.ts -t \"holds the record, the step, the mark|sends that step in the first lists\"'"
red: the cases failed against the mutation (exit 1) (62.7s)
```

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

**The search for the fact the change changed**, which is when the lists carry what a stage wrote:

```
git grep -n "readRecord(\|readsRecord" -- apps/desktop/src
git grep -n "chainSet(\|state: \"stopped\"" -- apps/desktop/src/daemon
git grep -n "work item's view shows it" -- docs/architecture.md
```

Cases that drive another program: none in `apps/desktop/test/chain-stage-cut-worktree.test.ts`, `apps/desktop/test/chain-left-steps.test.ts` and `apps/desktop/test/chain-stage-questions.test.ts`, whose new and changed cases drive the test's own daemon through its client
