# Phase 1: 1798111402-a-judgments-commit-that-is-cut-or-refused

## What this phase found

For the changelog fragment, which phase 3 writes: where git or a hook refused the commit of a judgment, Owlery took the decision and its step out of the work item's decisions again. A reversal, or a mark that a step was taken, that a person had given meanwhile was lost with them, and the next start asked the orchestrator for the same judgment a second time. The decision, the step and the person's word now stay, and the next start commits them and asks nothing again.

One departure from the frame. The frame has S12 held by today's cases. Those cases hold only that the step's write is marked to take the decision back, and none made `record-judgment.ts#recordJudgment` take it back. So `apps/desktop/test/judgment-records.test.ts` gained a case, "takes the decision written before it out of the record again, stops with the step's sentence and commits nothing (#1942 S12)", judged against S12 of `frame/design.md`.

One choice the frame left open: the cases of S10 stand in `apps/desktop/test/chain-judgment-cut.test.ts`. The judgment's commit waits there behind the person's push, which a real `pre-push` hook holds, since a push takes the worktree's turn and holds back no word. Where the daemon commits the person's word itself before the next start, that commit carries the blocks to the head and the judgment's commit closes the findings, so the cases read what the head holds and not which commit carried the word.

The cases on a refused commit, those of S10 and S11, were seen red with the source files as the commit before the phase holds them. `<scratch>/red.sh` runs `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts test/chain-judgments.test.ts -t 1942` in `apps/desktop`:

```
agentic red --from 4860c10dd --timeout 550 --tests "sh <scratch>/red.sh" apps/desktop/src/daemon/daemon-chain-run.ts apps/desktop/src/daemon/daemon-record.ts apps/desktop/src/daemon/judgment-left.ts apps/desktop/src/daemon/judgment-records.ts apps/desktop/src/daemon/record-judgment.ts
agentic red: red (exit 1 with the paths as 4860c10dd holds them, exit 0 at HEAD a8826d55c; 0 of 5 paths did not stand at 4860c10dd, and 0 files of HEAD's were taken out; 529.9s)
```

The take-back of a decision whose step was not written, in `apps/desktop/src/daemon/record-judgment.ts#recordJudgment`, is held by the S12 case. `<scratch>/m1.sh` runs `node scripts/test-in-electron.mjs test/judgment-records.test.ts` in `apps/desktop`:

```
agentic mutate apps/desktop/src/daemon/record-judgment.ts --replace "if (write.withdraws) acts" "if (false) acts" --tests "sh <scratch>/m1.sh"
red: the cases failed against the mutation (exit 1) (6.7s)
```

`<scratch>` is the builder's scratch directory of this phase.
