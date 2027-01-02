# Inspection: 1798721779-the-release-check-ends-on-a-slow-runner

## Claims re-run

The rows are of phase 5, the one part this branch adds to its base. The newest earlier verdict names a commit HEAD does not descend from, so this run audited as a first run does. Every run was made in a clone at fe390ce21, from its `apps/desktop`. `<cases>` is `node scripts/test-in-electron.mjs --project daemon test/chain-stage-cut-worktree.test.ts test/chain-merged-meanwhile.test.ts test/chain-left-steps.test.ts -t "says once that the pass|starts no ruling on|sends that step in the first|holds the record, the step, the mark"`, seven cases.

| Claim | Source | Command | Result |
|---|---|---|---|
| The three forms of S2, the step of an inspector and the step over a merged work item's question fail with the read of `chainSet` taken out | `trail/phases/phase-5.md`; `frame/plan.md` row 5 | `<cases>` with the two lines of the read removed | holds: 6 failed, each at its assertion on the lists. The three forms of S2 held decisions 1 and 3 and not 4, as on GitHub's runner. The case of the reversal passed, by the read of its own commit |
| The read covers a stop, and stands after the write of the chain | `trail/rounds/round-10.md`, findings 1 and 2; `trail/rounds/round-11.md` | `<cases>` with `chain.state !== "rested"` in the condition, then with the read moved before the write | holds: both forms of the merged case failed in each run, on an empty list of steps, and the five others passed |
| "says once that the pass did not carry a reversal out" holds the read of the pass's commit by itself | `trail/rounds/round-10.md`, finding 1, `answer:` | `<cases>` with the two calls of `daemon-chain-run.ts#readsRecord` taken out | holds: that case alone failed, at the last lists that show the chain running |
| The lists carry a check's decision with the chain's end while the pass is held back | issue #2281, its second comment | `<cases>` with a wait of 8 s at the top of `daemon-reads.ts#readCommits` | holds: 7 passed |
| `chain-no-request` and `chain-stage-questions` see a stage's question that the lists carry by mistake | `trail/phases/phase-5.md`, *The list of the cases* | the two cases, with no read on the timer and `records-sent.ts` changed to send a stage's questions as the window's | holds: both failed on the questions in the lists |
| The other cases that read the lists after a chain's end need no wait | the same list | the six cases it names of `chain-stage-refused`, `chain-handover`, `chain-judgments` and `chain-reversal-answers`, with the default interval of the daemon's pass set to 600 s | holds: 6 passed |
| A read costs 3.4 ms at the median for a record of 300 KB | `trail/phases/phase-5.md`, *What one read costs* | a probe in the clone, 60 reads of 300,211 bytes | holds: 3.42 ms at the median, 4.58 ms at the longest. One `chainSet` with that record took 5 to 6 ms, its send of the lists with it |
| The read throws over no such state of the record | `trail/rounds/round-10.md`, *Confirmations* | the same probe: `chainSet` over a record past the bound, one that does not read, a link, a folder at its path, one with no permission, a worktree that is gone, a work item that is gone, and after the daemon's close | holds: nothing threw, each of the first five gave one unread line beside the chain's end, and the folder that was gone kept what the daemon held |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The lists carry what a check decided with the chain's end | `daemon-chain-start.ts#ChainStartSubject.chainSet`, its callers, and the other writes of a chain under `src/daemon` | holds: each run that rests, is parked or stops, each refused start and each wait a person stops is stored there, and the write, the read and the send stand in one act with nothing awaited between |
| The case of line 66 holds that with the pass held back | `test/chain-stage-cut-worktree.test.ts` | holds: its daemon has no read on the timer while the chain runs, so no speed of the machine brings the decision by another way, and none keeps it out |
| Each case that reads a decision, a step or a question after a chain's end waits for it, unless it is sent with the end | the cases the issue and the phase name | holds: what they read is sent with the end or read as it is written. One case that looks for an absence asks for the read it needs |
| Each case changed is seen red with its fact taken out | the rows above | holds |
| The release note | `changelog.md`, the bullet of #2281 | holds: the decision, question or step comes with a chain that ends, stops or waits, and both delays it names remain. A chain that runs on has no read of its own after each stage, and the chain command tells the daemon nothing after the gate's record (`chain-command-stages.ts#gateRun`) |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-5.md`, *The read stands in* `chainSet`, *before it stores a chain*, and its `agentic mutate` command | since 3b60aadc1 the read stands after the chain is stored, and the line the command replaces reads `if (ended !== undefined) this.readsRecord(ended);` |

```aicd
target: 97ce4871eb0644df8044c8ee38142eb61d746fa0 against b900a071a4f358978d6c0f5caba7fbaec6aa044a
Verdict: cleared
```

```aicd
target: 878eed38ebd20550a8f8e4f7b204f682b4ca3e09 against 3be446e8ee7124181d544bbf73133ddf621df424
confirms: round-6#1
confirms: round-6#2
Verdict: cleared
```

```aicd
target: e90da066b92471214dfee542d6ee552dfb2df4a8 against 921685c462d47dcffbf81b57bafdca3f8a6b388a
confirms: round-7#1
Verdict: cleared
```

```aicd
target: f83c8bb6fe3a419ee30a855c156ccc052cbe6ae8 against e95ec13dc8da0d4e972ee825cf560e2409b7bd75
Verdict: cleared
```

```aicd
target: e5840ca4e03be2d4720afb5e94075a51c4c01ab0 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: cleared
```
